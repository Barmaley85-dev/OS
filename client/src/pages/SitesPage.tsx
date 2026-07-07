import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { Site } from '../types';

export default function SitesPage() {
  const [sites, setSites] = useState<Site[]>([]);
  const [code, setCode] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');

  async function load() {
    setSites(await api.sites.list());
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd() {
    if (!code.trim() || !address.trim()) {
      setError('Код и адрес обязательны');
      return;
    }
    setError('');
    try {
      await api.sites.create({ code: code.trim(), address: address.trim() });
      setCode('');
      setAddress('');
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось добавить');
    }
  }

  async function handleDelete(siteCode: string) {
    if (!confirm(`Удалить код «${siteCode}»?`)) return;
    await api.sites.remove(siteCode);
    load();
  }

  return (
    <div className="page">
      <h2>Справочник объектов (код → адрес)</h2>
      {error && <div className="notice error">{error}</div>}
      <div className="toolbar">
        <input type="text" placeholder="Код (напр. АТС-15)" value={code} onChange={(e) => setCode(e.target.value)} />
        <input type="text" placeholder="Адрес" value={address} onChange={(e) => setAddress(e.target.value)} style={{ minWidth: 280 }} />
        <button onClick={handleAdd}>Добавить</button>
      </div>
      <table>
        <thead>
          <tr>
            <th>Код объекта</th>
            <th>Адрес</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {sites.map((site) => (
            <tr key={site.code}>
              <td>{site.code}</td>
              <td>{site.address}</td>
              <td>
                <button className="danger" onClick={() => handleDelete(site.code)}>
                  Удалить
                </button>
              </td>
            </tr>
          ))}
          {sites.length === 0 && (
            <tr>
              <td colSpan={3} style={{ textAlign: 'center', color: '#6b7280' }}>
                Справочник пуст
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
