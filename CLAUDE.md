# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Type

Virtual Mood Board Creator - Angular 20.3 application using Metropolitan Museum of Art API with drag-and-drop functionality and local storage persistence.

## Development Commands

```bash
# Start development server (http://localhost:4200)
npm start
# or
ng serve

# Build for production
npm run build
# or
ng build

# Run unit tests (Karma)
npm test
# or
ng test

# Run a specific test file
ng test --include="**/path-to-spec.ts"

# Build in watch mode
npm run watch
# or
ng build --watch --configuration development

# Generate standalone components for this project
ng generate component components/search-bar --standalone
ng generate component components/art-gallery --standalone
ng generate component components/mood-board --standalone
ng generate service services/art --flat

# Install required dependencies
npm install @angular/cdk  # For drag-and-drop
```

## Architecture Overview

- **Standalone Components**: Angular's standalone components pattern (no NgModules)
- **Zoneless Change Detection**: Configured with `provideZonelessChangeDetection()` using signals
- **State Management**: RxJS for API streams, Angular signals for UI reactivity
- **API**: Metropolitan Museum of Art API (no authentication required)
- **Persistence**: localStorage for mood board state
- **Drag-and-Drop**: Angular CDK Drag-and-Drop module
- **Testing**: Karma/Jasmine for unit tests

## Key Components & Services

- **ArtService**: Manages Met API calls, mood board state (signal-based), and localStorage sync
- **SearchBarComponent**: Search input with RxJS debouncing (500ms)
- **ArtGalleryComponent**: Displays API search results as clickable cards
- **MoodBoardComponent**: Draggable grid of selected art pieces (max 6-9 items)

## RxJS Patterns to Use

```typescript
// Search input handling
fromEvent(input, 'input').pipe(
  debounceTime(500),
  distinctUntilChanged(),
  switchMap(event => this.artService.searchArt(event.target.value)),
  takeUntilDestroyed()
)
```

## Met Museum API Endpoints

```typescript
// Search for art
GET https://collectionapi.metmuseum.org/public/collection/v1/search?q={query}&hasImages=true

// Get object details
GET https://collectionapi.metmuseum.org/public/collection/v1/objects/{objectID}
```

## Local Storage Key

- **Key**: `moodBoard`
- **Format**: JSON array of ArtItem objects

## Important Implementation Notes

1. **Zoneless Setup**: Remove Zone.js imports, use signals for all state
2. **Signal State**: All UI state should use signals, not BehaviorSubjects
3. **Error Handling**: Handle API errors with catchError, display user-friendly messages
4. **Loading States**: Show spinners during API calls using loading signals
5. **Empty States**: Display helpful messages when gallery/board is empty
6. **Drag Constraints**: Limit mood board to 6-9 items for UI manageability

## Coding Standards

- **One interface per file**: Each interface must be in its own file
- **Interface file naming**: Files should be named after the interface (e.g., `art-item.interface.ts` for `ArtItem`)
- **Import structure**: Import interfaces individually from their respective files

## Testing Focus Areas

- ArtService: API calls, signal updates, localStorage sync
- SearchBarComponent: Debouncing, event emission
- MoodBoardComponent: Drag-drop reordering, item removal

## UI Requirements

- Scrapbook/polaroid aesthetic with box shadows
- Responsive layout (flex/grid)
- Smooth drag-and-drop with visual feedback
- Loading spinners and error states

## Reference

See `ARCHITECTURE.md` for detailed architectural specifications and implementation details.