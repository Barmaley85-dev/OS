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

export interface CanonicalRow {
  code: string;
  name: string;
  category: string;
  address: string;
  value: number;
  usefulLifeYears: number;
}

export interface SyncDiff {
  toAdd: Asset[];
  toUpdate: { before: Asset; after: Asset }[];
  toRemove: Asset[];
}
