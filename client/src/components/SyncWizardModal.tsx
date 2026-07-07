import { useState } from 'react';
import { api } from '../api/client';
import { SyncPreview } from '../types';

interface Props {
  onClose: () => void;
  onApplied: () => void;
}

export default function SyncWizardModal({ onClose, onApplied }: Props) {
  const [preview, setPreview] = useState<SyncPreview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState<{ added: number; updated: number; removed: number } | null>(null);

  async function handleFile(file: File) {
    setLoading(true);
    setError('');
    try {
      const result = await api.excel.syncPreview(file);
      setPreview(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось обработать файл');
    } finally {
      setLoading(false);
    }
  }

  async function handleApply() {
    if (!preview) return;
    setLoading(true);
    setError('');
    try {
      const result = await api.excel.syncApply(preview.syncId);
      setSummary(result.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось применить синхронизацию');
      if (err instanceof Error && (err as Error & { status?: number }).status === 410) {
        setPreview(null);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-backdrop">
      <div className="modal wide">
        <h3>Синхронизация с Excel от бухгалтерии</h3>
        {error && <div className="notice error">{error}</div>}

        {summary ? (
          <>
            <p>
              Готово: добавлено {summary.added}, обновлено {summary.updated}, удалено {summary.removed}.
            </p>
            <div className="modal-actions">
              <button onClick={onApplied}>Закрыть</button>
            </div>
          </>
        ) : !preview ? (
          <>
            <p>Загрузите файл выгрузки (.xlsx или .xls).</p>
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              disabled={loading}
            />
            <div className="modal-actions" style={{ marginTop: 16 }}>
              <button className="secondary" onClick={onClose}>
                Отмена
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="diff-section">
              <h4>Будет добавлено: {preview.toAdd.length}</h4>
              <ul className="diff-list">
                {preview.toAdd.map((a) => (
                  <li key={a.id}>
                    {a.code} — {a.name}
                  </li>
                ))}
              </ul>
            </div>
            <div className="diff-section">
              <h4>Будет обновлено: {preview.toUpdate.length}</h4>
              <ul className="diff-list">
                {preview.toUpdate.map(({ after }) => (
                  <li key={after.id}>
                    {after.code} — {after.name}
                  </li>
                ))}
              </ul>
            </div>
            <div className="diff-section">
              <h4>Будет удалено: {preview.toRemove.length}</h4>
              <ul className="diff-list">
                {preview.toRemove.map((a) => (
                  <li key={a.id}>
                    {a.code} — {a.name}
                  </li>
                ))}
              </ul>
            </div>
            <div className="modal-actions">
              <button className="secondary" onClick={onClose} disabled={loading}>
                Отмена
              </button>
              <button onClick={handleApply} disabled={loading}>
                {loading ? 'Применение…' : 'Подтвердить и применить'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
