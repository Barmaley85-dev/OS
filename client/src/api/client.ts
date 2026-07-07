import { Asset, AssetsResponse, Site, SyncPreview, RecognizeResponse } from '../types';

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Ошибка запроса (${res.status})`;
    try {
      const body = await res.json();
      if (body?.message) message = body.message;
    } catch {
      // ignore parse errors, keep default message
    }
    const err = new Error(message) as Error & { status?: number; code?: string };
    err.status = res.status;
    throw err;
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  assets: {
    list: (q = ''): Promise<AssetsResponse> =>
      fetch(`/api/assets${q ? `?q=${encodeURIComponent(q)}` : ''}`).then((res) => handle<AssetsResponse>(res)),
    create: (asset: Partial<Asset>): Promise<Asset> =>
      fetch('/api/assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(asset),
      }).then((res) => handle<Asset>(res)),
    update: (id: string, asset: Partial<Asset>): Promise<Asset> =>
      fetch(`/api/assets/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(asset),
      }).then((res) => handle<Asset>(res)),
    remove: (id: string): Promise<void> =>
      fetch(`/api/assets/${id}`, { method: 'DELETE' }).then((res) => handle<void>(res)),
  },
  sites: {
    list: (): Promise<Site[]> => fetch('/api/sites').then((res) => handle<Site[]>(res)),
    create: (site: Site): Promise<Site> =>
      fetch('/api/sites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(site),
      }).then((res) => handle<Site>(res)),
    update: (code: string, address: string): Promise<Site> =>
      fetch(`/api/sites/${encodeURIComponent(code)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address }),
      }).then((res) => handle<Site>(res)),
    remove: (code: string): Promise<void> =>
      fetch(`/api/sites/${encodeURIComponent(code)}`, { method: 'DELETE' }).then((res) => handle<void>(res)),
  },
  excel: {
    exportUrl: '/api/excel/export',
    syncPreview: (file: File): Promise<SyncPreview> => {
      const formData = new FormData();
      formData.append('file', file);
      return fetch('/api/excel/sync/preview', { method: 'POST', body: formData }).then((res) =>
        handle<SyncPreview>(res)
      );
    },
    syncApply: (
      syncId: string
    ): Promise<{ items: Asset[]; summary: { added: number; updated: number; removed: number } }> =>
      fetch('/api/excel/sync/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ syncId }),
      }).then((res) =>
        handle<{ items: Asset[]; summary: { added: number; updated: number; removed: number } }>(res)
      ),
  },
  photo: {
    recognize: (photoBase64: string): Promise<RecognizeResponse> =>
      fetch('/api/photo/recognize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ photoBase64 }),
      }).then((res) => handle<RecognizeResponse>(res)),
    attach: (assetId: string, photoBase64: string): Promise<Asset> =>
      fetch('/api/photo/attach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assetId, photoBase64 }),
      }).then((res) => handle<Asset>(res)),
  },
};
