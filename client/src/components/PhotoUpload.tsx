import { ChangeEvent } from 'react';
import { compressImage } from '../utils/imageCompress';

interface Props {
  value: string;
  onChange: (base64: string) => void;
}

export default function PhotoUpload({ value, onChange }: Props) {
  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImage(file);
    onChange(compressed);
  }

  return (
    <div>
      {value && <img src={value} alt="Фото" className="thumb" style={{ width: 80, height: 80, marginBottom: 8 }} />}
      <input type="file" accept="image/*" onChange={handleFile} />
    </div>
  );
}
