export interface ArtItem {
  id: number;
  title: string;
  artist: string;
  imageUrl: string;
  primaryImageSmall?: string;
  department?: string;
  objectDate?: string;
}

export interface MetSearchResponse {
  total: number;
  objectIDs: number[] | null;
}

export interface MetObjectResponse {
  objectID: number;
  title: string;
  artistDisplayName: string;
  primaryImage: string;
  primaryImageSmall: string;
  department: string;
  objectDate: string;
  isPublicDomain: boolean;
}