import fs from 'fs';
import path from 'path';

export class JsonStore<T> {
  private cache: T;

  constructor(private filePath: string, private defaultValue: T) {
    this.cache = this.load();
  }

  private load(): T {
    if (!fs.existsSync(this.filePath)) {
      fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
      fs.writeFileSync(this.filePath, JSON.stringify(this.defaultValue, null, 2));
    }
    return JSON.parse(fs.readFileSync(this.filePath, 'utf-8'));
  }

  get(): T {
    return this.cache;
  }

  set(next: T): void {
    this.cache = next;
    fs.writeFileSync(this.filePath, JSON.stringify(next, null, 2));
  }
}
