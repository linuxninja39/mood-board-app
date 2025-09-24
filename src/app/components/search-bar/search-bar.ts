import { Component, ElementRef, ViewChild, OnInit, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { fromEvent, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, map, switchMap } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ArtService } from '../../services/art.service';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.scss'
})
export class SearchBarComponent implements OnInit {
  @ViewChild('searchInput', { static: true }) searchInput!: ElementRef<HTMLInputElement>;

  private artService = inject(ArtService);
  private destroyRef = inject(DestroyRef);

  searchTerm = '';

  ngOnInit(): void {
    this.initializeSearch();
  }

  private initializeSearch(): void {
    fromEvent<InputEvent>(this.searchInput.nativeElement, 'input')
      .pipe(
        debounceTime(500),
        map((event: InputEvent) => (event.target as HTMLInputElement).value.trim()),
        distinctUntilChanged(),
        switchMap(query => {
          return this.artService.searchArt(query);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        error: (err) => console.error('Search error:', err)
      });
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.searchInput.nativeElement.value = '';
    this.artService.searchArt('').subscribe();
    this.artService.clearError();
  }

  get loading() {
    return this.artService.loading;
  }

  get hasSearchTerm(): boolean {
    return this.searchTerm.length > 0;
  }
}