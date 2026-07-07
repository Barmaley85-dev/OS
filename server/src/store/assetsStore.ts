import path from 'path';
import { JsonStore } from './jsonStore';
import { Asset } from '../types';

export const assetsStore = new JsonStore<Asset[]>(
  path.join(__dirname, '../../data/assets.json'),
  []
);
