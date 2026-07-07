import { Router } from 'express';
import { assetsStore } from '../store/assetsStore';
import { recognizeAssetNumber, RecognitionUnavailableError } from '../services/visionRecognition';
import { Asset } from '../types';

export const photoRouter = Router();

function normalizeCode(code: string): string {
  return code.trim().toUpperCase().replace(/\s+/g, '');
}

function levenshtein(a: string, b: string): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

function findMatches(recognizedCode: string, assets: Asset[]): Asset[] {
  const normalizedRecognized = normalizeCode(recognizedCode);
  if (!normalizedRecognized) return [];

  const exact = assets.filter((a) => normalizeCode(a.code) === normalizedRecognized);
  if (exact.length > 0) return exact;

  return assets.filter((a) => {
    const normalizedAssetCode = normalizeCode(a.code);
    if (
      normalizedAssetCode.includes(normalizedRecognized) ||
      normalizedRecognized.includes(normalizedAssetCode)
    ) {
      return true;
    }
    return levenshtein(normalizedAssetCode, normalizedRecognized) <= 2;
  });
}

photoRouter.post('/recognize', async (req, res) => {
  const { photoBase64 } = req.body as { photoBase64?: string };
  if (!photoBase64) {
    return res.status(400).json({ error: 'NO_PHOTO', message: 'Фото не передано' });
  }
  try {
    const recognizedCode = await recognizeAssetNumber(photoBase64);
    const matches = recognizedCode ? findMatches(recognizedCode, assetsStore.get()) : [];
    res.json({ recognizedCode, matches });
  } catch (err) {
    if (err instanceof RecognitionUnavailableError) {
      return res.status(503).json({ error: 'RECOGNITION_UNAVAILABLE', message: err.message });
    }
    console.error(err);
    const message = err instanceof Error ? err.message : 'Ошибка распознавания';
    res.status(502).json({ error: 'RECOGNITION_FAILED', message });
  }
});

photoRouter.post('/attach', (req, res) => {
  const { assetId, photoBase64 } = req.body as { assetId?: string; photoBase64?: string };
  if (!assetId || !photoBase64) {
    return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'assetId и фото обязательны' });
  }
  const all = assetsStore.get();
  const idx = all.findIndex((a) => a.id === assetId);
  if (idx === -1) {
    return res.status(404).json({ error: 'NOT_FOUND', message: 'Актив не найден' });
  }
  all[idx] = { ...all[idx], photo: photoBase64 };
  assetsStore.set(all);
  res.json(all[idx]);
});
