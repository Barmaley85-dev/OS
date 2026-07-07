import { Router } from 'express';
import multer from 'multer';
import crypto from 'crypto';
import { assetsStore } from '../store/assetsStore';
import { parseAccountingExcel, ExcelImportError } from '../services/excelImport';
import { buildAssetsWorkbook } from '../services/excelExport';
import { computeDiff, applyDiff } from '../services/syncEngine';
import { SyncDiff } from '../types';

export const excelRouter = Router();
const upload = multer({ storage: multer.memoryStorage() });

const SYNC_TTL_MS = 15 * 60 * 1000;
const pendingSyncs = new Map<string, { diff: SyncDiff; expiresAt: number }>();

function cleanupExpired() {
  const now = Date.now();
  for (const [id, entry] of pendingSyncs) {
    if (entry.expiresAt < now) pendingSyncs.delete(id);
  }
}

excelRouter.get('/export', (_req, res) => {
  const buffer = buildAssetsWorkbook(assetsStore.get());
  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  res.setHeader('Content-Disposition', 'attachment; filename="registry.xlsx"');
  res.send(buffer);
});

excelRouter.post('/sync/preview', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'NO_FILE', message: 'Файл не передан' });
  }
  try {
    const rows = parseAccountingExcel(req.file.buffer);
    const diff = computeDiff(assetsStore.get(), rows);

    cleanupExpired();
    const syncId = crypto.randomUUID();
    pendingSyncs.set(syncId, { diff, expiresAt: Date.now() + SYNC_TTL_MS });

    res.json({
      syncId,
      toAdd: diff.toAdd,
      toUpdate: diff.toUpdate,
      toRemove: diff.toRemove,
    });
  } catch (err) {
    if (err instanceof ExcelImportError) {
      return res.status(400).json({ error: 'IMPORT_ERROR', message: err.message });
    }
    throw err;
  }
});

excelRouter.post('/sync/apply', (req, res) => {
  const { syncId } = req.body as { syncId?: string };
  if (!syncId || !pendingSyncs.has(syncId)) {
    return res.status(410).json({
      error: 'SYNC_EXPIRED',
      message: 'Предпросмотр устарел, загрузите файл заново',
    });
  }
  const entry = pendingSyncs.get(syncId)!;
  pendingSyncs.delete(syncId);

  if (entry.expiresAt < Date.now()) {
    return res.status(410).json({
      error: 'SYNC_EXPIRED',
      message: 'Предпросмотр устарел, загрузите файл заново',
    });
  }

  const next = applyDiff(assetsStore.get(), entry.diff);
  assetsStore.set(next);

  res.json({
    items: next,
    summary: {
      added: entry.diff.toAdd.length,
      updated: entry.diff.toUpdate.length,
      removed: entry.diff.toRemove.length,
    },
  });
});
