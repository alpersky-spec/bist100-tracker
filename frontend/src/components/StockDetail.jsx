import React from 'react';
import StockChart from './StockChart';

const fmt = (n, digits = 2) =>
  n != null ? n.toLocaleString('tr-TR', { minimumFractionDigits: digits, maximumFractionDigits: digits }) : '-';

const fmtB = (n) => {
  if (n == null) return '-';
  if (n >= 1e9) return '₺' + (n / 1e9).toFixed(2) + ' Mlr';
  if (n >= 1e6) return '₺' + (n / 1e6).toFixed(2) + ' Mln';
  return '₺' + n.toLocaleString('tr-TR');
};

export default function StockDetail({ stock, chartData, period, onPeriodChange, onBack }) {
  const isPositive = (stock.changePercent ?? 0) >= 0;

  return (
    <div className="stock-detail">
      <button className="back-btn" onClick={onBack}>
        ← Listeye Dön
      </button>

      <div className="detail-header">
        <div className="detail-title">
          <h1 className="detail-symbol">{stock.symbol}</h1>
          <p className="detail-name">{stock.name}</p>
        </div>
        <div className="detail-price-block">
          <div className="detail-price">₺{fmt(stock.price)}</div>
          <div className={`detail-change ${isPositive ? 'up' : 'down'}`}>
            {isPositive ? '▲' : '▼'} {Math.abs(stock.change ?? 0).toFixed(2)} ({Math.abs(stock.changePercent ?? 0).toFixed(2)}%)
          </div>
        </div>
      </div>

      {/* Grafik */}
      <StockChart
        data={chartData}
        symbol={stock.symbol}
        period={period}
        onPeriodChange={onPeriodChange}
      />

      {/* İstatistikler */}
      <div className="stats-grid">
        <StatCard label="Önceki Kapanış" value={`₺${fmt(stock.prevClose)}`} />
        <StatCard label="Açılış" value={`₺${fmt(stock.open)}`} />
        <StatCard label="52 Hafta Yüksek" value={`₺${fmt(stock.high52w)}`} />
        <StatCard label="52 Hafta Düşük" value={`₺${fmt(stock.low52w)}`} />
        <StatCard label="İşlem Hacmi" value={fmt(stock.volume, 0)} />
        <StatCard label="Piyasa Değeri" value={fmtB(stock.marketCap)} />
      </div>

      <p className="data-delay-note">
        ⚠️ Veriler yaklaşık 15 dakika gecikmelidir (Yahoo Finance). Gerçek zamanlı veri için borsa üyeliği gerekmektedir.
      </p>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="stat-card">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
    </div>
  );
}
