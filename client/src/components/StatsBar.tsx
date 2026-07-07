interface Props {
  count: number;
  activeCount: number;
  totalValue: number;
}

export default function StatsBar({ count, activeCount, totalValue }: Props) {
  return (
    <div className="stats-bar">
      <div className="stat-card">
        <div className="label">Всего активов</div>
        <div className="value">{count}</div>
      </div>
      <div className="stat-card">
        <div className="label">В эксплуатации</div>
        <div className="value">{activeCount}</div>
      </div>
      <div className="stat-card">
        <div className="label">Суммарная стоимость</div>
        <div className="value">{totalValue.toLocaleString('ru-RU')}</div>
      </div>
    </div>
  );
}
