import { Asset } from '../types';
import AssetTable from './AssetTable';

interface Props {
  title: string;
  assets: Asset[];
  onPick: (asset: Asset) => void;
  onClose: () => void;
}

export default function MatchPickerModal({ title, assets, onPick, onClose }: Props) {
  return (
    <div className="modal-backdrop">
      <div className="modal wide">
        <h3>{title}</h3>
        <AssetTable assets={assets} onPick={onPick} />
        <div className="modal-actions" style={{ marginTop: 16 }}>
          <button className="secondary" onClick={onClose}>
            Отмена
          </button>
        </div>
      </div>
    </div>
  );
}
