import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, CdkDropList, CdkDrag, moveItemInArray } from '@angular/cdk/drag-drop';
import { ArtService } from '../../services/art.service';
import { ArtItem } from '../../models/art-item.interface';

@Component({
  selector: 'app-mood-board',
  standalone: true,
  imports: [CommonModule, CdkDropList, CdkDrag],
  templateUrl: './mood-board.html',
  styleUrl: './mood-board.scss'
})
export class MoodBoardComponent {
  private artService = inject(ArtService);

  moodBoard = this.artService.moodBoard;
  moodBoardCount = this.artService.moodBoardCount;

  isEmpty = computed(() => this.moodBoard().length === 0);
  isFull = computed(() => this.moodBoard().length >= 9);

  onDrop(event: CdkDragDrop<ArtItem[]>): void {
    if (event.previousIndex !== event.currentIndex) {
      this.artService.reorderMoodBoard(event.previousIndex, event.currentIndex);
    }
  }

  removeFromBoard(id: number): void {
    this.artService.removeFromMoodBoard(id);
  }

  trackByArtId(index: number, item: ArtItem): number {
    return item.id;
  }
}