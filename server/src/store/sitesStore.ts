import path from 'path';
import { JsonStore } from './jsonStore';
import { Site } from '../types';

export const sitesStore = new JsonStore<Site[]>(
  path.join(__dirname, '../../data/sites.json'),
  []
);
