/**
 * API Servis Katmanı
 * Backend'e tüm HTTP isteklerini buradan yapıyoruz.
 */

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

async function apiFetch(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, options);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

// Tüm hisseleri getir
export const fetchAllStocks = () => apiFetch('/stocks');

// Tek hisse detayı
export const fetchStock = (symbol) => apiFetch(`/stocks/${symbol}`);

// Grafik (geçmiş) verisi
export const fetchStockHistory = (symbol, period = '1mo') =>
  apiFetch(`/stocks/${symbol}/history?period=${period}`);

// BIST 100 endeks verisi
export const fetchBist100Index = () => apiFetch('/index/bist100');

// Sembol listesi
export const fetchSymbols = () => apiFetch('/symbols');
