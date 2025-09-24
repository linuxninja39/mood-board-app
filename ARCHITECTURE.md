# Virtual Mood Board Creator: Architecture Reference

## Overview
Angular 18+ zoneless application for creating art-inspired mood boards using the Metropolitan Museum of Art API with drag-and-drop functionality and local storage persistence.

## Core Requirements
- Clean architecture with clear component boundaries
- Robust RxJS usage for data flow
- Loading, empty, and error states handling
- Scrapbook aesthetic UI with drag-and-drop
- Local storage persistence
- Unit tests for critical logic
- Development time: 45-120 minutes

## Technology Stack
- **Framework**: Angular 18+ (zoneless, standalone components, signals)
- **State Management**: RxJS for API streams, Angular signals for UI reactivity
- **HTTP**: Angular HttpClient
- **Persistence**: localStorage
- **Styling**: CSS with flex/grid, optional Angular Material
- **Drag-and-Drop**: Angular CDK Drag-and-Drop
- **API**: Metropolitan Museum of Art API (no auth required)
- **Testing**: Jasmine/Karma

## Component Architecture

### Component Structure
```
AppComponent (Root)
├── SearchBarComponent (Search input with RxJS debouncing)
├── ArtGalleryComponent (Display API results)
└── MoodBoardComponent (Draggable mood board grid)
```

### Directory Structure
```
src/app/
├── components/
│   ├── search-bar/
│   │   ├── search-bar.component.ts
│   │   ├── search-bar.component.html
│   │   ├── search-bar.component.scss
│   │   └── search-bar.component.spec.ts
│   ├── art-gallery/
│   │   ├── art-gallery.component.ts
│   │   ├── art-gallery.component.html
│   │   ├── art-gallery.component.scss
│   │   └── art-gallery.component.spec.ts
│   └── mood-board/
│       ├── mood-board.component.ts
│       ├── mood-board.component.html
│       ├── mood-board.component.scss
│       └── mood-board.component.spec.ts
├── services/
│   ├── art.service.ts
│   └── art.service.spec.ts
├── models/
│   ├── art-item.interface.ts
│   ├── met-search-response.interface.ts
│   └── met-object-response.interface.ts
├── app.component.ts
├── app.component.html
├── app.component.scss
└── app.component.spec.ts
```

### Interface Organization
- **One interface per file**: Each interface should be in its own file
- **File naming**: Files should be named after the interface they contain (e.g., `art-item.interface.ts` for `ArtItem` interface)
- **Import structure**: Import interfaces individually from their respective files

## Data Flow Architecture

### Search Flow
1. **SearchBarComponent** captures input via `fromEvent`
2. RxJS pipeline: `debounceTime(500)` → `distinctUntilChanged` → `switchMap`
3. **ArtService** makes API call to Met Museum
4. Results converted to `signal<ArtItem[]>` via `toSignal()`
5. **ArtGalleryComponent** consumes signal for display

### Mood Board State
1. **ArtService** maintains `signal<ArtItem[]>` for mood board
2. Add/remove operations update signal using `update()` or `mutate()`
3. Changes automatically synced to localStorage
4. **MoodBoardComponent** binds to signal for reactive rendering

### API Integration
- **Search Endpoint**: `/search?q={query}&hasImages=true` (returns object IDs)
- **Object Details**: `/objects/{id}` (returns full art details)
- **Data Model**: `ArtItem { id, title, imageUrl, artist, primaryImageSmall }`
- **Error Handling**: `catchError` operator with error signal updates

### Local Storage
- **Key**: `moodBoard`
- **Format**: JSON array of ArtItem objects
- **Operations**: Load on init, save on add/remove/reorder
- **Max Items**: 6-9 items (UI constraint)

## Component Specifications

### SearchBarComponent
- **Input**: Text input with Material Design styling
- **RxJS**: `fromEvent` → `debounceTime(500)` → `distinctUntilChanged`
- **Output**: Emits search queries to ArtService

### ArtGalleryComponent
- **Input**: `signal<ArtItem[]>` from ArtService
- **Display**: Grid of art cards with image, title, artist
- **Actions**: Add button on each card
- **States**: Loading spinner, empty state, error message

### MoodBoardComponent
- **Input**: `signal<ArtItem[]>` for selected items
- **Display**: Draggable grid (CDK Drag-and-Drop)
- **Actions**: Remove button, drag handles
- **Persistence**: Auto-saves reorder to localStorage
- **Empty State**: "Start your mood board!" message

### ArtService
- **Responsibilities**:
  - Met API integration
  - Signal-based state management
  - Local storage sync
  - Error handling
- **Methods**:
  - `searchArt(query: string): Observable<ArtItem[]>`
  - `addToMoodBoard(item: ArtItem): void`
  - `removeFromMoodBoard(id: number): void`
  - `reorderMoodBoard(previousIndex: number, currentIndex: number): void`

## Zoneless Configuration

### Setup
```typescript
// main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { provideZonelessChangeDetection } from '@angular/core';

bootstrapApplication(AppComponent, {
  providers: [
    provideZonelessChangeDetection(),
    // other providers
  ]
});
```

### Signal Usage
```typescript
// art.service.ts
export class ArtService {
  private moodBoardSignal = signal<ArtItem[]>([]);
  readonly moodBoard = this.moodBoardSignal.asReadonly();

  searchResults = signal<ArtItem[]>([]);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
}
```

## RxJS Patterns

### Key Operators
- `debounceTime(500)` - Search input throttling
- `distinctUntilChanged()` - Prevent duplicate searches
- `switchMap()` - Cancel previous requests
- `catchError()` - Error handling
- `map()` - Transform API responses
- `tap()` - Side effects (loading states)
- `takeUntilDestroyed()` - Auto-unsubscribe

### Example Pipeline
```typescript
fromEvent(this.searchInput.nativeElement, 'input').pipe(
  debounceTime(500),
  distinctUntilChanged(),
  switchMap(event => this.artService.searchArt(event.target.value)),
  takeUntilDestroyed()
)
```

## UI/UX Specifications

### Layout
- **Desktop**: Search bar top, gallery left, mood board right
- **Mobile**: Stacked vertically (search → gallery → board)
- **Responsive**: CSS Grid with `grid-template-areas`

### Styling
- **Theme**: Scrapbook/polaroid aesthetic
- **Cards**: Box shadows, slight rotation, white borders
- **Colors**: Warm, craft-inspired palette
- **Animations**: Fade-in for new items, scale on hover
- **Drag Feedback**: Ghost element, drop zones highlighted

### Accessibility
- ARIA labels for all interactive elements
- Keyboard navigation support
- Focus indicators
- Screen reader announcements for state changes

## Testing Strategy

### Unit Test Coverage
1. **ArtService**
   - API call mocking with HttpClientTestingModule
   - Signal updates verification
   - Local storage sync
   - Error handling scenarios

2. **SearchBarComponent**
   - Debouncing behavior
   - Event emission
   - Input validation

3. **MoodBoardComponent**
   - Drag-and-drop reordering
   - Remove functionality
   - Local storage updates

### Test Examples
```typescript
// art.service.spec.ts
it('should add item to mood board and save to localStorage', () => {
  const item: ArtItem = { id: 1, title: 'Test', imageUrl: '', artist: '' };
  service.addToMoodBoard(item);

  expect(service.moodBoard()).toContain(item);
  expect(localStorage.getItem('moodBoard')).toContain(JSON.stringify(item));
});
```

## Error Handling

### API Errors
- 404: Display "No results found"
- Rate limiting: Show retry message
- Network errors: Display offline indicator

### Validation
- Empty search prevention
- Mood board size limit (6-9 items)
- Duplicate item prevention

### Local Storage
- JSON parse errors: Fallback to empty array
- Storage quota: Alert user, offer cleanup

## Performance Optimizations

### Change Detection
- Zoneless with signals reduces unnecessary checks
- OnPush strategy for all components
- `trackBy` functions for ngFor loops

### API Optimization
- Debounced searches
- Request cancellation with switchMap
- Image lazy loading

### Bundle Size
- Standalone components for tree-shaking
- Lazy load Angular Material components
- Minimal external dependencies

## Development Workflow

### Initial Setup
```bash
# Create project with standalone components
ng new mood-board-app --standalone --routing=false --style=scss

# Add Angular CDK
ng add @angular/cdk

# Configure zoneless
# Update main.ts and app.config.ts
```

### Component Generation
```bash
ng generate component components/search-bar --standalone
ng generate component components/art-gallery --standalone
ng generate component components/mood-board --standalone
ng generate service services/art --flat
```

### Met Museum API

#### Search Endpoint
```
GET https://collectionapi.metmuseum.org/public/collection/v1/search?q={query}&hasImages=true
```

#### Object Details
```
GET https://collectionapi.metmuseum.org/public/collection/v1/objects/{objectID}
```

#### Response Mapping
```typescript
interface MetObject {
  objectID: number;
  title: string;
  artistDisplayName: string;
  primaryImageSmall: string;
}

// Map to ArtItem
{
  id: metObject.objectID,
  title: metObject.title,
  artist: metObject.artistDisplayName || 'Unknown',
  imageUrl: metObject.primaryImageSmall
}
```

## Implementation Priorities

### Phase 1 (30 min)
1. Project setup with zoneless config
2. Basic component structure
3. ArtService with Met API integration

### Phase 2 (30 min)
1. Search functionality with RxJS
2. Gallery display with loading states
3. Add to mood board functionality

### Phase 3 (30 min)
1. Drag-and-drop implementation
2. Local storage persistence
3. Error handling and empty states

### Phase 4 (30 min)
1. UI polish and animations
2. Unit tests for critical paths
3. Documentation and cleanup

## Trade-offs & Decisions

### Chosen
- **Zoneless**: Showcase modern Angular patterns
- **Signals**: Simpler than full state management library
- **CDK Drag-Drop**: Lightweight, well-integrated
- **Local Storage**: Simple persistence for POC

### Deferred
- **Advanced drag features**: Multi-select, resize
- **Full test coverage**: Focus on critical paths
- **Complex animations**: Basic transitions only
- **PWA features**: Offline mode, service workers

## Future Enhancements
- Filter by art category/period
- Board sharing via URL
- Multiple boards support
- Export board as image
- Cloud sync with auth