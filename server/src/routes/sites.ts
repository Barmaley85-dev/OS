import { Router } from 'express';
import { sitesStore } from '../store/sitesStore';
import { Site } from '../types';

export const sitesRouter = Router();

sitesRouter.get('/', (_req, res) => {
  res.json(sitesStore.get());
});

sitesRouter.post('/', (req, res) => {
  const body = req.body as Partial<Site>;
  if (!body.code || !body.address) {
    return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Код и адрес обязательны' });
  }
  const all = sitesStore.get();
  if (all.some((s) => s.code === body.code)) {
    return res.status(409).json({ error: 'DUPLICATE_CODE', message: 'Такой код уже существует' });
  }
  const site: Site = { code: body.code, address: body.address };
  all.push(site);
  sitesStore.set(all);
  res.status(201).json(site);
});

sitesRouter.put('/:code', (req, res) => {
  const all = sitesStore.get();
  const idx = all.findIndex((s) => s.code === req.params.code);
  if (idx === -1) {
    return res.status(404).json({ error: 'NOT_FOUND', message: 'Объект не найден' });
  }
  const body = req.body as Partial<Site>;
  all[idx] = { code: all[idx].code, address: body.address ?? all[idx].address };
  sitesStore.set(all);
  res.json(all[idx]);
});

sitesRouter.delete('/:code', (req, res) => {
  const all = sitesStore.get();
  const next = all.filter((s) => s.code !== req.params.code);
  if (next.length === all.length) {
    return res.status(404).json({ error: 'NOT_FOUND', message: 'Объект не найден' });
  }
  sitesStore.set(next);
  res.status(204).send();
});
