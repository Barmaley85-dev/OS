import { Asset } from '../types';

interface Props {
  assets: Asset[];
  onEdit?: (asset: Asset) => void;
  onDelete?: (asset: Asset) => void;
  onPick?: (asset: Asset) => void;
}

export default function AssetTable({ assets, onEdit, onDelete, onPick }: Props) {
  return (
    <table>
      <thead>
        <tr>
          <th>Фото</th>
          <th>Номер ОС</th>
          <th>Наименование</th>
          <th>Категория</th>
          <th>Адрес</th>
          <th>Стоимость</th>
          <th>Статус</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {assets.map((asset) => (
          <tr key={asset.id}>
            <td>{asset.photo && <img src={asset.photo} alt="" className="thumb" />}</td>
            <td>{asset.code}</td>
            <td>{asset.name}</td>
            <td>{asset.category}</td>
            <td>{asset.address}</td>
            <td>{asset.value.toLocaleString('ru-RU')}</td>
            <td>{asset.status === 'active' ? 'в эксплуатации' : 'списан'}</td>
            <td style={{ display: 'flex', gap: 6 }}>
              {onPick && (
                <button className="secondary" onClick={() => onPick(asset)}>
                  Выбрать
                </button>
              )}
              {onEdit && (
                <button className="secondary" onClick={() => onEdit(asset)}>
                  Изменить
                </button>
              )}
              {onDelete && (
                <button className="danger" onClick={() => onDelete(asset)}>
                  Удалить
                </button>
              )}
            </td>
          </tr>
        ))}
        {assets.length === 0 && (
          <tr>
            <td colSpan={8} style={{ textAlign: 'center', color: '#6b7280' }}>
              Нет активов
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
