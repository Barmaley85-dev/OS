import { Router } from 'express';
import crypto from 'crypto';
import { assetsStore } from '../store/assetsStore';
import { resolveAddress } from '../services/addressResolver';
import { Asset } from '../types';

export const assetsRouter = Router();

function computeStats(items: Asset[]) {
  return {
    count: items.length,
    activeCount: items.filter((a) => a.status === 'active').length,
    totalValue: items.reduce((sum, a) => sum + (Number(a.value) || 0), 0),
  };
}

assetsRouter.get('/', (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  const all = assetsStore.get();
  const items = q
    ? all.filter((a) =>
        [a.name, a.address, a.code, a.category].some((field) =>
          field.toLowerCase().includes(q)
        )
      )
    : all;
  res.json({ items, stats: computeStats(all) });
});

assetsRouter.post('/', (req, res) => {
  const body = req.body as Partial<Asset>;
  if (!body.code || !body.name) {
    return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Номер ОС и наименование обязательны' });
  }
  const address = body.address && body.address.trim()
    ? body.address
    : resolveAddress(body.name, body.code);

  const asset: Asset = {
    id: crypto.randomUUID(),
    code: body.code,
    name: body.name,
    category: body.category || '',
    address,
    purchaseDate: body.purchaseDate || '',
    value: Number(body.value) || 0,
    usefulLifeYears: Number(body.usefulLifeYears) || 0,
    status: body.status === 'retired' ? 'retired' : 'active',
    notes: body.notes || '',
    photo: body.photo || '',
  };

  const all = assetsStore.get();
  all.push(asset);
  assetsStore.set(all);
  res.status(201).json(asset);
});

assetsRouter.put('/:id', (req, res) => {
  const all = assetsStore.get();
  const idx = all.findIndex((a) => a.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'NOT_FOUND', message: 'Актив не найден' });
  }
  const body = req.body as Partial<Asset>;
  const updated: Asset = { ...all[idx], ...body, id: all[idx].id };
  all[idx] = updated;
  assetsStore.set(all);
  res.json(updated);
});

assetsRouter.delete('/:id', (req, res) => {
  const all = assetsStore.get();
  const next = all.filter((a) => a.id !== req.params.id);
  if (next.length === all.length) {
    return res.status(404).json({ error: 'NOT_FOUND', message: 'Актив не найден' });
  }
  assetsStore.set(next);
  res.status(204).send();
});
