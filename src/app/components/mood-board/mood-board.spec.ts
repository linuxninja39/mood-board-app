import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { MoodBoardComponent } from './mood-board';

describe('MoodBoardComponent', () => {
  let component: MoodBoardComponent;
  let fixture: ComponentFixture<MoodBoardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MoodBoardComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient()
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MoodBoardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
