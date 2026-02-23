import React, { useState, useEffect, useCallback, useRef } from 'react';
import StockTable from './components/StockTable';
import StockChart from './components/StockChart';
import StockDetail from './components/StockDetail';
import IndexBar from './components/IndexBar';
import SearchBar from './components/SearchBar';
import { useWebSocket } from './hooks/useWebSocket';
import { fetchAllStocks, fetchStockHistory } from './services/api';
import './App.css';

export default function App() {
  const [stocks, setStocks] = useState([]);
  const [filteredStocks, setFilteredStocks] = useState([]);
  const [selectedStock, setSelectedStock] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [chartPeriod, setChartPeriod] = useState('1mo');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'changePercent', dir: 'desc' });
  const [searchQuery, setSearchQuery] = useState('');
  const [view, setView] = useState('table'); // 'table' | 'detail'

  // İlk veri yükleme
  useEffect(() => {
    loadStocks();
  }, []);

  const loadStocks = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await fetchAllStocks();
      setStocks(result.data);
      setFilteredStocks(result.data);
      setLastUpdate(new Date());
    } catch (e) {
      setError('Veriler yüklenirken hata oluştu: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  // WebSocket ile canlı güncelleme
  const { connected } = useWebSocket({
    onUpdate: (updates) => {
      setStocks(prev => prev.map(stock => {
        const update = updates.find(u => u.symbol === stock.symbol);
        return update ? { ...stock, ...update } : stock;
      }));
      setLastUpdate(new Date());
    }
  });

  // Arama filtresi
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredStocks(stocks);
      return;
    }
    const q = searchQuery.toLowerCase();
    setFilteredStocks(stocks.filter(s =>
      s.symbol?.toLowerCase().includes(q) ||
      s.name?.toLowerCase().includes(q)
    ));
  }, [searchQuery, stocks]);

  // Sıralama
  const handleSort = useCallback((key) => {
    setSortConfig(prev => ({
      key,
      dir: prev.key === key && prev.dir === 'desc' ? 'asc' : 'desc'
    }));
  }, []);

  const sortedStocks = [...filteredStocks].sort((a, b) => {
    const aVal = a[sortConfig.key] ?? -Infinity;
    const bVal = b[sortConfig.key] ?? -Infinity;
    return sortConfig.dir === 'desc' ? bVal - aVal : aVal - bVal;
  });

  // Hisse seçimi ve grafik yükleme
  const handleSelectStock = async (stock) => {
    setSelectedStock(stock);
    setView('detail');
    await loadChart(stock.symbol, chartPeriod);
  };

  const loadChart = async (symbol, period) => {
    try {
      setChartData(null);
      const result = await fetchStockHistory(symbol, period);
      setChartData(result.data);
    } catch (e) {
      console.error('Grafik yüklenemedi:', e);
    }
  };

  const handlePeriodChange = (period) => {
    setChartPeriod(period);
    if (selectedStock) loadChart(selectedStock.symbol, period);
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <div className="logo">
            <span className="logo-icon">◈</span>
            <span className="logo-text">BIST<span>100</span></span>
          </div>
          <div className="connection-status">
            <span className={`dot ${connected ? 'live' : 'offline'}`}></span>
            <span>{connected ? 'Canlı' : 'Bağlantı Kesildi'}</span>
          </div>
        </div>
        <div className="header-center">
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
        </div>
        <div className="header-right">
          {lastUpdate && (
            <span className="update-time">
              Son güncelleme: {lastUpdate.toLocaleTimeString('tr-TR')}
            </span>
          )}
          <button className="refresh-btn" onClick={loadStocks} disabled={loading}>
            {loading ? '⟳' : '↺'} Yenile
          </button>
        </div>
      </header>

      {/* BIST 100 Index Bar */}
      <IndexBar />

      {/* Veri Kaynağı Bilgisi */}
      <div className="data-notice">
        <span>📊 Veri kaynağı: Yahoo Finance · ~15 dakika gecikmeli · Borsa saatleri: 10:00–18:00 (TSİ)</span>
      </div>

      {/* Ana İçerik */}
      <main className="main">
        {error && (
          <div className="error-banner">
            ⚠️ {error}
            <button onClick={loadStocks}>Tekrar dene</button>
          </div>
        )}

        {view === 'detail' && selectedStock ? (
          <StockDetail
            stock={selectedStock}
            chartData={chartData}
            period={chartPeriod}
            onPeriodChange={handlePeriodChange}
            onBack={() => setView('table')}
          />
        ) : (
          <StockTable
            stocks={sortedStocks}
            loading={loading}
            sortConfig={sortConfig}
            onSort={handleSort}
            onSelect={handleSelectStock}
          />
        )}
      </main>
    </div>
  );
}
