import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { HttpClient } from '@angular/common/http';
import { ArtService } from './art.service';
import { ArtItem } from '../models/art-item.interface';
import { MetSearchResponse } from '../models/met-search-response.interface';
import { MetObjectResponse } from '../models/met-object-response.interface';

describe('ArtService', () => {
  let service: ArtService;
  let httpMock: HttpTestingController;
  const API_BASE_URL = 'https://collectionapi.metmuseum.org/public/collection/v1';

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ArtService,
        provideZonelessChangeDetection()
      ]
    });
    service = TestBed.inject(ArtService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('searchArt', () => {
    it('should return empty array for empty query', (done) => {
      service.searchArt('').subscribe(results => {
        expect(results).toEqual([]);
        expect(service.searchResults()).toEqual([]);
        done();
      });
    });

    it('should search and return art items', (done) => {
      const mockSearchResponse: MetSearchResponse = {
        total: 2,
        objectIDs: [1, 2]
      };

      const mockObject1: MetObjectResponse = {
        objectID: 1,
        title: 'Starry Night',
        artistDisplayName: 'Van Gogh',
        primaryImage: 'image1.jpg',
        primaryImageSmall: 'small1.jpg',
        department: 'European Paintings',
        objectDate: '1889',
        isPublicDomain: true
      };

      const mockObject2: MetObjectResponse = {
        objectID: 2,
        title: 'Mona Lisa',
        artistDisplayName: 'Da Vinci',
        primaryImage: 'image2.jpg',
        primaryImageSmall: 'small2.jpg',
        department: 'European Paintings',
        objectDate: '1503',
        isPublicDomain: true
      };

      service.searchArt('paintings').subscribe(results => {
        expect(results.length).toBe(2);
        expect(results[0].title).toBe('Starry Night');
        expect(results[1].title).toBe('Mona Lisa');
        expect(service.searchResults()).toEqual(results);
        done();
      });

      const searchReq = httpMock.expectOne(`${API_BASE_URL}/search?q=paintings&hasImages=true`);
      searchReq.flush(mockSearchResponse);

      const detailReq1 = httpMock.expectOne(`${API_BASE_URL}/objects/1`);
      detailReq1.flush(mockObject1);

      const detailReq2 = httpMock.expectOne(`${API_BASE_URL}/objects/2`);
      detailReq2.flush(mockObject2);
    });

    it('should handle search errors', (done) => {
      service.searchArt('error').subscribe(results => {
        expect(results).toEqual([]);
        expect(service.error()).toBeTruthy();
        done();
      });

      const req = httpMock.expectOne(`${API_BASE_URL}/search?q=error&hasImages=true`);
      req.error(new ErrorEvent('Network error'));
    });
  });

  describe('mood board operations', () => {
    const mockItem: ArtItem = {
      id: 1,
      title: 'Test Art',
      artist: 'Test Artist',
      imageUrl: 'test.jpg'
    };

    it('should add item to mood board', () => {
      service.addToMoodBoard(mockItem);
      expect(service.moodBoard()).toContain(mockItem);
      expect(service.moodBoardCount()).toBe(1);
    });

    it('should not add duplicate items', () => {
      service.addToMoodBoard(mockItem);
      service.addToMoodBoard(mockItem);
      expect(service.moodBoardCount()).toBe(1);
    });

    it('should remove item from mood board', () => {
      service.addToMoodBoard(mockItem);
      expect(service.moodBoardCount()).toBe(1);

      service.removeFromMoodBoard(mockItem.id);
      expect(service.moodBoard()).not.toContain(mockItem);
      expect(service.moodBoardCount()).toBe(0);
    });

    it('should reorder mood board items', () => {
      const item1: ArtItem = { ...mockItem, id: 1, title: 'Item 1' };
      const item2: ArtItem = { ...mockItem, id: 2, title: 'Item 2' };
      const item3: ArtItem = { ...mockItem, id: 3, title: 'Item 3' };

      service.addToMoodBoard(item1);
      service.addToMoodBoard(item2);
      service.addToMoodBoard(item3);

      service.reorderMoodBoard(0, 2);

      const board = service.moodBoard();
      expect(board[0]).toEqual(item2);
      expect(board[1]).toEqual(item3);
      expect(board[2]).toEqual(item1);
    });

    it('should enforce max items limit', () => {
      // Add max items
      for (let i = 0; i < 9; i++) {
        service.addToMoodBoard({
          ...mockItem,
          id: i,
          title: `Item ${i}`
        });
      }

      expect(service.moodBoardCount()).toBe(9);
      expect(service.canAddToBoard()).toBe(false);

      // Try to add one more
      service.addToMoodBoard({
        ...mockItem,
        id: 10,
        title: 'Item 10'
      });

      expect(service.moodBoardCount()).toBe(9);
      expect(service.error()).toContain('limited to 9 items');
    });
  });

  describe('localStorage persistence', () => {
    it('should save mood board to localStorage', () => {
      const mockItem: ArtItem = {
        id: 1,
        title: 'Test Art',
        artist: 'Test Artist',
        imageUrl: 'test.jpg'
      };

      service.addToMoodBoard(mockItem);

      const stored = localStorage.getItem('moodBoard');
      expect(stored).toBeTruthy();
      const parsed = JSON.parse(stored!);
      expect(parsed).toEqual([mockItem]);
    });

    it('should load mood board from localStorage on init', () => {
      const mockItems: ArtItem[] = [
        { id: 1, title: 'Art 1', artist: 'Artist 1', imageUrl: 'url1.jpg' },
        { id: 2, title: 'Art 2', artist: 'Artist 2', imageUrl: 'url2.jpg' }
      ];

      localStorage.setItem('moodBoard', JSON.stringify(mockItems));

      // Create new service instance to trigger load
      const newService = new ArtService(TestBed.inject(HttpClient));
      expect(newService.moodBoard()).toEqual(mockItems);
      expect(newService.moodBoardCount()).toBe(2);
    });
  });
});