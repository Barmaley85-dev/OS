import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { Asset, AssetsResponse } from '../types';
import SearchBar from '../components/SearchBar';
import StatsBar from '../components/StatsBar';
import AssetTable from '../components/AssetTable';
import AssetFormModal from '../components/AssetFormModal';
import SyncWizardModal from '../components/SyncWizardModal';

export default function RegistryPage() {
  const [data, setData] = useState<AssetsResponse>({ items: [], stats: { count: 0, activeCount: 0, totalValue: 0 } });
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Asset | null>(null);
  const [creating, setCreating] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState('');

  async function load(q = query) {
    try {
      const res = await api.assets.list(q);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить реестр');
    }
  }

  useEffect(() => {
    load('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => load(query), 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  async function handleDelete(asset: Asset) {
    if (!confirm(`Удалить актив «${asset.name}»?`)) return;
    await api.assets.remove(asset.id);
    load();
  }

  return (
    <div className="page">
      {error && <div className="notice error">{error}</div>}
      <StatsBar {...data.stats} />
      <div className="toolbar">
        <SearchBar value={query} onChange={setQuery} />
        <button onClick={() => setCreating(true)}>Добавить актив</button>
        <button className="secondary" onClick={() => setSyncing(true)}>
          Синхронизировать с Excel
        </button>
        <a className="secondary" href={api.excel.exportUrl} style={{ textDecoration: 'none' }}>
          <button className="secondary">Экспорт в Excel</button>
        </a>
      </div>
      <AssetTable assets={data.items} onEdit={setEditing} onDelete={handleDelete} />

      {creating && (
        <AssetFormModal
          onClose={() => setCreating(false)}
          onSave={async (form) => {
            await api.assets.create(form);
            setCreating(false);
            load();
          }}
        />
      )}

      {editing && (
        <AssetFormModal
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={async (form) => {
            await api.assets.update(editing.id, form);
            setEditing(null);
            load();
          }}
        />
      )}

      {syncing && (
        <SyncWizardModal
          onClose={() => setSyncing(false)}
          onApplied={() => {
            setSyncing(false);
            load();
          }}
        />
      )}
    </div>
  );
}
