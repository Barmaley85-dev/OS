import * as XLSX from 'xlsx';
import { CanonicalRow } from '../types';

const HEADER_ALIASES: Record<keyof CanonicalRow, string[]> = {
  code: ['номер ос', 'номер', 'инв номер', 'инвентарный номер', 'код ос'],
  name: ['наименование', 'название', 'наименование ос'],
  category: ['категория', 'тип', 'вид оборудования'],
  address: ['адрес', 'адрес объекта', 'местоположение'],
  value: ['стоимость', 'балансовая стоимость', 'цена'],
  usefulLifeYears: ['срок службы', 'срок службы лет', 'срок полезного использования'],
};

function normalizeHeader(raw: string): string {
  return String(raw)
    .toLowerCase()
    .trim()
    .replace(/[.,;:]+$/g, '')
    .replace(/\s+/g, ' ');
}

function buildHeaderMap(rawHeaders: string[]): Partial<Record<string, keyof CanonicalRow>> {
  const map: Partial<Record<string, keyof CanonicalRow>> = {};
  for (const rawHeader of rawHeaders) {
    const normalized = normalizeHeader(rawHeader);
    for (const field of Object.keys(HEADER_ALIASES) as (keyof CanonicalRow)[]) {
      if (HEADER_ALIASES[field].includes(normalized)) {
        map[rawHeader] = field;
        break;
      }
    }
  }
  return map;
}

export class ExcelImportError extends Error {}

export function parseAccountingExcel(buffer: Buffer): CanonicalRow[] {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];

  const rawRows: Record<string, unknown>[] = XLSX.utils.sheet_to_json(sheet, { defval: '' });
  if (rawRows.length === 0) {
    throw new ExcelImportError('Файл пуст или не содержит строк данных');
  }

  const rawHeaders = Object.keys(rawRows[0]);
  const headerMap = buildHeaderMap(rawHeaders);
  const hasCode = Object.values(headerMap).includes('code');
  if (!hasCode) {
    throw new ExcelImportError('Не найдена колонка «Номер ОС» — сверка невозможна');
  }

  const rows: CanonicalRow[] = rawRows.map((rawRow) => {
    const canonical: CanonicalRow = {
      code: '',
      name: '',
      category: '',
      address: '',
      value: 0,
      usefulLifeYears: 0,
    };
    for (const [rawHeader, field] of Object.entries(headerMap)) {
      if (!field) continue;
      const rawValue = rawRow[rawHeader];
      if (field === 'value' || field === 'usefulLifeYears') {
        (canonical[field] as number) = Number(rawValue) || 0;
      } else {
        (canonical[field] as string) = String(rawValue ?? '').trim();
      }
    }
    return canonical;
  }).filter((row) => row.code);

  return rows;
}
