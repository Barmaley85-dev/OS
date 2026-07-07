import * as XLSX from 'xlsx';
import { Asset } from '../types';

export function buildAssetsWorkbook(assets: Asset[]): Buffer {
  const rows = assets.map((a) => ({
    'Номер ОС': a.code,
    'Наименование': a.name,
    'Категория': a.category,
    'Адрес': a.address,
    'Дата приобретения': a.purchaseDate,
    'Стоимость': a.value,
    'Срок службы, лет': a.usefulLifeYears,
    'Статус': a.status === 'active' ? 'в эксплуатации' : 'списан',
    'Примечание': a.notes,
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Реестр ОС');
  return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
}
