export interface Asset {
  id: string;
  code: string;
  name: string;
  category: string;
  address: string;
  purchaseDate: string;
  value: number;
  usefulLifeYears: number;
  status: 'active' | 'retired';
  notes: string;
  photo: string;
}

export interface Site {
  code: string;
  address: string;
}

export interface AssetsResponse {
  items: Asset[];
  stats: { count: number; activeCount: number; totalValue: number };
}

export interface SyncPreview {
  syncId: string;
  toAdd: Asset[];
  toUpdate: { before: Asset; after: Asset }[];
  toRemove: Asset[];
}

export interface RecognizeResponse {
  recognizedCode: string;
  matches: Asset[];
}
