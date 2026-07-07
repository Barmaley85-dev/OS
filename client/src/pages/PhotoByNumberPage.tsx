import { ChangeEvent, useState } from 'react';
import { api } from '../api/client';
import { compressImage } from '../utils/imageCompress';
import { Asset, RecognizeResponse } from '../types';
import MatchPickerModal from '../components/MatchPickerModal';
import AssetFormModal from '../components/AssetFormModal';

type Status = 'idle' | 'recognizing' | 'unavailable' | 'error' | 'done';

export default function PhotoByNumberPage() {
  const [photo, setPhoto] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const [result, setResult] = useState<RecognizeResponse | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [allAssets, setAllAssets] = useState<Asset[]>([]);
  const [creatingDraft, setCreatingDraft] = useState(false);
  const [attached, setAttached] = useState<Asset | null>(null);

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttached(null);
    setResult(null);
    const compressed = await compressImage(file);
    setPhoto(compressed);
    setStatus('recognizing');
    setMessage('');
    try {
      const res = await api.photo.recognize(compressed);
      setResult(res);
      setStatus('done');
    } catch (err) {
      const status_ = (err as Error & { status?: number }).status;
      if (status_ === 503) {
        setStatus('unavailable');
        setMessage(err instanceof Error ? err.message : 'Распознавание недоступно');
      } else {
        setStatus('error');
        setMessage(err instanceof Error ? err.message : 'Ошибка распознавания');
      }
    }
  }

  async function attachTo(asset: Asset) {
    const updated = await api.photo.attach(asset.id, photo);
    setAttached(updated);
    setPickerOpen(false);
  }

  async function openManualPicker() {
    const res = await api.assets.list();
    setAllAssets(res.items);
    setPickerOpen(true);
  }

  return (
    <div className="page">
      <h2>Фото по номеру</h2>
      <p>Загрузите фото бирки с номером ОС — система попробует распознать номер и найти нужную позицию реестра.</p>

      <input type="file" accept="image/*" onChange={handleFile} />

      {photo && (
        <div style={{ marginTop: 16 }}>
          <img src={photo} alt="Загруженное фото" style={{ maxWidth: 240, borderRadius: 8 }} />
        </div>
      )}

      {status === 'recognizing' && <div className="notice">Распознавание номера…</div>}

      {status === 'unavailable' && !attached && (
        <>
          <div className="notice">
            Распознавание недоступно: {message}. Можно выбрать актив вручную или создать новую позицию.
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="secondary" onClick={openManualPicker}>
              Выбрать вручную из списка
            </button>
            <button onClick={() => setCreatingDraft(true)}>Создать новую позицию</button>
          </div>
        </>
      )}

      {status === 'error' && <div className="notice error">{message}</div>}

      {attached && (
        <div className="notice">
          Фото прикреплено к «{attached.name}» (№{attached.code}).
        </div>
      )}

      {status === 'done' && result && !attached && (
        <div style={{ marginTop: 16 }}>
          <p>Распознанный номер: {result.recognizedCode || '(не распознан)'}</p>

          {result.matches.length === 1 && (
            <button onClick={() => attachTo(result.matches[0])}>
              Прикрепить к «{result.matches[0].name}» (№{result.matches[0].code})
            </button>
          )}

          {result.matches.length > 1 && (
            <button onClick={() => setPickerOpen(true)}>
              Выбрать из {result.matches.length} похожих совпадений
            </button>
          )}

          {result.matches.length === 0 && (
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="secondary" onClick={openManualPicker}>
                Выбрать вручную из списка
              </button>
              <button onClick={() => setCreatingDraft(true)}>Создать новую позицию</button>
            </div>
          )}
        </div>
      )}

      {pickerOpen && (
        <MatchPickerModal
          title={result && result.matches.length > 1 ? 'Похожие совпадения' : 'Выбрать актив вручную'}
          assets={result && result.matches.length > 1 ? result.matches : allAssets}
          onPick={attachTo}
          onClose={() => setPickerOpen(false)}
        />
      )}

      {creatingDraft && (
        <AssetFormModal
          initial={{ code: result?.recognizedCode || '', photo }}
          onClose={() => setCreatingDraft(false)}
          onSave={async (form) => {
            const created = await api.assets.create(form);
            setAttached(created);
            setCreatingDraft(false);
          }}
        />
      )}
    </div>
  );
}
