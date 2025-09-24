import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, forkJoin, from, throwError } from 'rxjs';
import { map, catchError, switchMap, tap } from 'rxjs/operators';
import { ArtItem } from '../models/art-item.interface';
import { MetSearchResponse } from '../models/met-search-response.interface';
import { MetObjectResponse } from '../models/met-object-response.interface';

@Injectable({
  providedIn: 'root'
})
export class ArtService {
  private readonly API_BASE_URL = 'https://collectionapi.metmuseum.org/public/collection/v1';
  private readonly STORAGE_KEY = 'moodBoard';
  private readonly MAX_BOARD_ITEMS = 9;
  private readonly MAX_SEARCH_RESULTS = 20;

  // Signals for state management
  private moodBoardSignal = signal<ArtItem[]>([]);
  private searchResultsSignal = signal<ArtItem[]>([]);
  private loadingSignal = signal<boolean>(false);
  private errorSignal = signal<string | null>(null);

  // Public readonly signals
  readonly moodBoard = this.moodBoardSignal.asReadonly();
  readonly searchResults = this.searchResultsSignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();
  readonly moodBoardCount = computed(() => this.moodBoardSignal().length);
  readonly canAddToBoard = computed(() => this.moodBoardSignal().length < this.MAX_BOARD_ITEMS);

  constructor(private http: HttpClient) {
    this.loadMoodBoardFromStorage();
  }

  searchArt(query: string): Observable<ArtItem[]> {
    if (!query || query.trim().length === 0) {
      this.searchResultsSignal.set([]);
      return of([]);
    }

    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    const searchUrl = `${this.API_BASE_URL}/search?q=${encodeURIComponent(query)}&hasImages=true`;

    return this.http.get<MetSearchResponse>(searchUrl).pipe(
      switchMap(response => {
        if (!response.objectIDs || response.objectIDs.length === 0) {
          this.loadingSignal.set(false);
          this.searchResultsSignal.set([]);
          return of([]);
        }

        // Limit results to prevent too many API calls
        const limitedIds = response.objectIDs.slice(0, this.MAX_SEARCH_RESULTS);

        // Fetch details for each object ID
        const detailRequests = limitedIds.map(id =>
          this.http.get<MetObjectResponse>(`${this.API_BASE_URL}/objects/${id}`).pipe(
            map(obj => this.mapToArtItem(obj)),
            catchError(() => of(null)) // Skip items that fail to load
          )
        );

        return forkJoin(detailRequests);
      }),
      map(items => items.filter((item): item is ArtItem => item !== null && item.imageUrl !== '')),
      tap(items => {
        this.searchResultsSignal.set(items);
        this.loadingSignal.set(false);
      }),
      catchError(error => {
        console.error('Search error:', error);
        this.errorSignal.set('Failed to search artworks. Please try again.');
        this.loadingSignal.set(false);
        this.searchResultsSignal.set([]);
        return of([]);
      })
    );
  }

  addToMoodBoard(item: ArtItem): void {
    const currentBoard = this.moodBoardSignal();

    // Check if item already exists
    if (currentBoard.some(boardItem => boardItem.id === item.id)) {
      return;
    }

    // Check max items limit
    if (currentBoard.length >= this.MAX_BOARD_ITEMS) {
      this.errorSignal.set(`Mood board is limited to ${this.MAX_BOARD_ITEMS} items`);
      return;
    }

    this.moodBoardSignal.update(board => [...board, item]);
    this.saveMoodBoardToStorage();
  }

  removeFromMoodBoard(id: number): void {
    this.moodBoardSignal.update(board => board.filter(item => item.id !== id));
    this.saveMoodBoardToStorage();
  }

  reorderMoodBoard(previousIndex: number, currentIndex: number): void {
    const board = [...this.moodBoardSignal()];
    const [movedItem] = board.splice(previousIndex, 1);
    board.splice(currentIndex, 0, movedItem);
    this.moodBoardSignal.set(board);
    this.saveMoodBoardToStorage();
  }

  clearError(): void {
    this.errorSignal.set(null);
  }

  private mapToArtItem(metObject: MetObjectResponse): ArtItem {
    return {
      id: metObject.objectID,
      title: metObject.title || 'Untitled',
      artist: metObject.artistDisplayName || 'Unknown Artist',
      imageUrl: metObject.primaryImageSmall || metObject.primaryImage || '',
      primaryImageSmall: metObject.primaryImageSmall,
      department: metObject.department,
      objectDate: metObject.objectDate
    };
  }

  private loadMoodBoardFromStorage(): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const items = JSON.parse(stored) as ArtItem[];
        if (Array.isArray(items)) {
          this.moodBoardSignal.set(items);
        }
      }
    } catch (error) {
      console.error('Failed to load mood board from storage:', error);
      this.moodBoardSignal.set([]);
    }
  }

  private saveMoodBoardToStorage(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.moodBoardSignal()));
    } catch (error) {
      console.error('Failed to save mood board to storage:', error);
      this.errorSignal.set('Failed to save mood board. Storage might be full.');
    }
  }
}