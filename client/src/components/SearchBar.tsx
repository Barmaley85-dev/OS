interface Props {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchBar({ value, onChange }: Props) {
  return (
    <input
      type="text"
      placeholder="Поиск по названию, адресу, номеру, категории"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{ minWidth: 320 }}
    />
  );
}
