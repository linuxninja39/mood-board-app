import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ArtGallery } from './art-gallery';

describe('ArtGallery', () => {
  let component: ArtGallery;
  let fixture: ComponentFixture<ArtGallery>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArtGallery]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ArtGallery);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
