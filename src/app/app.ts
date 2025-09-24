import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SearchBarComponent } from './components/search-bar/search-bar';
import { ArtGalleryComponent } from './components/art-gallery/art-gallery';
import { MoodBoardComponent } from './components/mood-board/mood-board';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    SearchBarComponent,
    ArtGalleryComponent,
    MoodBoardComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  title = 'Virtual Mood Board';
}
