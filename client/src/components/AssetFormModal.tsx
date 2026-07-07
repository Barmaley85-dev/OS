import { useState } from 'react';
import { Asset } from '../types';
import PhotoUpload from './PhotoUpload';

type FormState = Omit<Asset, 'id'>;

interface Props {
  initial?: Partial<Asset>;
  onSave: (asset: FormState) => Promise<void>;
  onClose: () => void;
}

const EMPTY: FormState = {
  code: '',
  name: '',
  category: '',
  address: '',
  purchaseDate: '',
  value: 0,
  usefulLifeYears: 0,
  status: 'active',
  notes: '',
  photo: '',
};

export default function AssetFormModal({ initial, onSave, onClose }: Props) {
  const [form, setForm] = useState<FormState>({ ...EMPTY, ...initial });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit() {
    if (!form.code.trim() || !form.name.trim()) {
      setError('Номер ОС и наименование обязательны');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave(form);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h3>{initial?.id ? 'Редактировать актив' : 'Новый актив'}</h3>
        {error && <div className="notice error">{error}</div>}
        <div className="form-grid">
          <label>
            Номер ОС
            <input type="text" value={form.code} onChange={(e) => update('code', e.target.value)} />
          </label>
          <label>
            Наименование
            <input type="text" value={form.name} onChange={(e) => update('name', e.target.value)} />
          </label>
          <label>
            Категория
            <input type="text" value={form.category} onChange={(e) => update('category', e.target.value)} />
          </label>
          <label>
            Адрес
            <input type="text" value={form.address} onChange={(e) => update('address', e.target.value)} />
          </label>
          <label>
            Дата приобретения
            <input
              type="date"
              value={form.purchaseDate}
              onChange={(e) => update('purchaseDate', e.target.value)}
            />
          </label>
          <label>
            Балансовая стоимость
            <input
              type="number"
              value={form.value}
              onChange={(e) => update('value', Number(e.target.value))}
            />
          </label>
          <label>
            Срок службы, лет
            <input
              type="number"
              value={form.usefulLifeYears}
              onChange={(e) => update('usefulLifeYears', Number(e.target.value))}
            />
          </label>
          <label>
            Статус
            <select value={form.status} onChange={(e) => update('status', e.target.value as Asset['status'])}>
              <option value="active">в эксплуатации</option>
              <option value="retired">списан</option>
            </select>
          </label>
          <label className="full">
            Примечание
            <textarea value={form.notes} onChange={(e) => update('notes', e.target.value)} rows={2} />
          </label>
          <label className="full">
            Фото
            <PhotoUpload value={form.photo} onChange={(base64) => update('photo', base64)} />
          </label>
        </div>
        <div className="modal-actions">
          <button className="secondary" onClick={onClose} disabled={saving}>
            Отмена
          </button>
          <button onClick={handleSubmit} disabled={saving}>
            {saving ? 'Сохранение…' : 'Сохранить'}
          </button>
        </div>
      </div>
    </div>
  );
}
