export interface ArtItem {
  id: number;
  title: string;
  artist: string;
  imageUrl: string;
  primaryImageSmall?: string;
  department?: string;
  objectDate?: string;
}