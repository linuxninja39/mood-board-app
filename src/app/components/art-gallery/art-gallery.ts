import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ArtService } from '../../services/art.service';
import { ArtItem } from '../../models/art-item.interface';

@Component({
  selector: 'app-art-gallery',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './art-gallery.html',
  styleUrl: './art-gallery.scss'
})
export class ArtGalleryComponent {
  private artService = inject(ArtService);

  searchResults = this.artService.searchResults;
  loading = this.artService.loading;
  error = this.artService.error;
  moodBoard = this.artService.moodBoard;
  canAddToBoard = this.artService.canAddToBoard;

  hasResults = computed(() => this.searchResults().length > 0);
  isEmpty = computed(() => !this.loading() && this.searchResults().length === 0);

  isInMoodBoard(item: ArtItem): boolean {
    return this.moodBoard().some(boardItem => boardItem.id === item.id);
  }

  canAddItem(item: ArtItem): boolean {
    return this.canAddToBoard() && !this.isInMoodBoard(item);
  }

  addToMoodBoard(item: ArtItem): void {
    if (this.canAddItem(item)) {
      this.artService.addToMoodBoard(item);
    }
  }

  trackByArtId(index: number, item: ArtItem): number {
    return item.id;
  }
}