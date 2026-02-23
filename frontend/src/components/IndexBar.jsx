import React, { useEffect, useState } from 'react';
import { fetchBist100Index } from '../services/api';

// ─── BIST 100 Endeks Şeridi ────────────────────────────────────────────────────
export function IndexBar() {
  const [index, setIndex] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const result = await fetchBist100Index();
        setIndex(result.data);
      } catch (e) {
        console.warn('Endeks verisi alınamadı');
      }
    };
    load();
    const interval = setInterval(load, 60000);
    return () => clearInterval(interval);
  }, []);

  if (!index) return <div className="index-bar skeleton"></div>;

  const isPositive = (index.changePercent ?? 0) >= 0;
  return (
    <div className="index-bar">
      <div className="index-item">
        <span className="index-name">BIST 100</span>
        <span className="index-value">{index.price?.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</span>
        <span className={`index-change ${isPositive ? 'up' : 'down'}`}>
          {isPositive ? '▲' : '▼'} {Math.abs(index.changePercent ?? 0).toFixed(2)}%
        </span>
      </div>
      <span className="index-delay">Yahoo Finance · ~15dk gecikmeli</span>
    </div>
  );
}

// ─── Arama Çubuğu ─────────────────────────────────────────────────────────────
export function SearchBar({ value, onChange }) {
  return (
    <div className="search-wrapper">
      <span className="search-icon">🔍</span>
      <input
        type="text"
        className="search-input"
        placeholder="Hisse ara... (örn: THYAO, Türk Hava)"
        value={value}
        onChange={e => onChange(e.target.value)}
      />
      {value && (
        <button className="search-clear" onClick={() => onChange('')}>✕</button>
      )}
    </div>
  );
}

export default IndexBar;
