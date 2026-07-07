import { useState } from 'react';
import RegistryPage from './pages/RegistryPage';
import SitesPage from './pages/SitesPage';
import PhotoByNumberPage from './pages/PhotoByNumberPage';

type Tab = 'registry' | 'sites' | 'photo';

export default function App() {
  const [tab, setTab] = useState<Tab>('registry');

  return (
    <div>
      <header className="app-header">
        <h1>Реестр основных средств</h1>
        <button
          className={`tab-button ${tab === 'registry' ? 'active' : ''}`}
          onClick={() => setTab('registry')}
        >
          Реестр
        </button>
        <button
          className={`tab-button ${tab === 'sites' ? 'active' : ''}`}
          onClick={() => setTab('sites')}
        >
          Справочник объектов
        </button>
        <button
          className={`tab-button ${tab === 'photo' ? 'active' : ''}`}
          onClick={() => setTab('photo')}
        >
          Фото по номеру
        </button>
      </header>
      {tab === 'registry' && <RegistryPage />}
      {tab === 'sites' && <SitesPage />}
      {tab === 'photo' && <PhotoByNumberPage />}
    </div>
  );
}
