import crypto from 'crypto';
import { Asset, CanonicalRow, SyncDiff } from '../types';
import { resolveAddress } from './addressResolver';

function buildNewAsset(row: CanonicalRow): Asset {
  const address = row.address || resolveAddress(row.name, row.code);
  return {
    id: crypto.randomUUID(),
    code: row.code,
    name: row.name,
    category: row.category,
    address,
    purchaseDate: '',
    value: row.value,
    usefulLifeYears: row.usefulLifeYears,
    status: 'active',
    notes: '',
    photo: '',
  };
}

export function computeDiff(existing: Asset[], imported: CanonicalRow[]): SyncDiff {
  const byCode = new Map(existing.map((a) => [a.code, a]));
  const importedCodes = new Set(imported.map((r) => r.code));

  const toAdd: Asset[] = [];
  const toUpdate: { before: Asset; after: Asset }[] = [];

  for (const row of imported) {
    const match = byCode.get(row.code);
    if (!match) {
      toAdd.push(buildNewAsset(row));
    } else {
      const after: Asset = {
        ...match,
        name: row.name,
        category: row.category,
        address: row.address || match.address,
        value: row.value,
        usefulLifeYears: row.usefulLifeYears,
      };
      toUpdate.push({ before: match, after });
    }
  }

  const toRemove = existing.filter((a) => !importedCodes.has(a.code));

  return { toAdd, toUpdate, toRemove };
}

export function applyDiff(existing: Asset[], diff: SyncDiff): Asset[] {
  const removedIds = new Set(diff.toRemove.map((a) => a.id));
  const updatedById = new Map(diff.toUpdate.map((u) => [u.before.id, u.after]));

  const kept = existing
    .filter((a) => !removedIds.has(a.id))
    .map((a) => updatedById.get(a.id) ?? a);

  return [...kept, ...diff.toAdd];
}
