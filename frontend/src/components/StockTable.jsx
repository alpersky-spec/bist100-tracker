import React from 'react';

const fmt = (n, digits = 2) =>
  n != null ? n.toLocaleString('tr-TR', { minimumFractionDigits: digits, maximumFractionDigits: digits }) : '-';

const fmtVol = (n) => {
  if (n == null) return '-';
  if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(0) + 'K';
  return n.toString();
};

export default function StockTable({ stocks, loading, sortConfig, onSort, onSelect }) {
  const columns = [
    { key: 'symbol', label: 'Sembol' },
    { key: 'name', label: 'Şirket Adı' },
    { key: 'price', label: 'Fiyat (₺)' },
    { key: 'change', label: 'Değişim' },
    { key: 'changePercent', label: '% Değişim' },
    { key: 'prevClose', label: 'Önceki Kapanış' },
    { key: 'volume', label: 'Hacim' },
    { key: 'marketCap', label: 'Piyasa Değeri' },
  ];

  if (loading && stocks.length === 0) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>BIST 100 verileri yükleniyor...</p>
      </div>
    );
  }

  return (
    <div className="table-container">
      <div className="table-header-info">
        <span>{stocks.length} hisse gösteriliyor</span>
      </div>
      <div className="table-scroll">
        <table className="stock-table">
          <thead>
            <tr>
              <th>#</th>
              {columns.map(col => (
                <th
                  key={col.key}
                  onClick={() => onSort(col.key)}
                  className={`sortable ${sortConfig.key === col.key ? 'active' : ''}`}
                >
                  {col.label}
                  {sortConfig.key === col.key && (
                    <span className="sort-arrow">{sortConfig.dir === 'desc' ? ' ↓' : ' ↑'}</span>
                  )}
                </th>
              ))}
              <th>Grafik</th>
            </tr>
          </thead>
          <tbody>
            {stocks.map((stock, i) => {
              const isPositive = (stock.changePercent ?? 0) >= 0;
              return (
                <tr
                  key={stock.symbol}
                  className={`stock-row ${isPositive ? 'positive' : 'negative'}`}
                  onClick={() => onSelect(stock)}
                >
                  <td className="rank">{i + 1}</td>
                  <td className="symbol">{stock.symbol}</td>
                  <td className="name">{stock.name || '-'}</td>
                  <td className="price">{fmt(stock.price)}</td>
                  <td className={`change ${isPositive ? 'up' : 'down'}`}>
                    {isPositive ? '+' : ''}{fmt(stock.change)}
                  </td>
                  <td className={`change-pct ${isPositive ? 'up' : 'down'}`}>
                    <span className="badge">
                      {isPositive ? '▲' : '▼'} {Math.abs(stock.changePercent ?? 0).toFixed(2)}%
                    </span>
                  </td>
                  <td>{fmt(stock.prevClose)}</td>
                  <td>{fmtVol(stock.volume)}</td>
                  <td>{fmtVol(stock.marketCap)}</td>
                  <td>
                    <button className="chart-btn" onClick={(e) => { e.stopPropagation(); onSelect(stock); }}>
                      📈
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
