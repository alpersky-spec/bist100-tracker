import React, { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

const PERIODS = [
  { key: '1d', label: '1G' },
  { key: '5d', label: '5G' },
  { key: '1mo', label: '1A' },
  { key: '3mo', label: '3A' },
  { key: '6mo', label: '6A' },
  { key: '1y', label: '1Y' },
  { key: '2y', label: '2Y' },
  { key: '5y', label: '5Y' },
];

export default function StockChart({ data, symbol, period, onPeriodChange }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!data || !canvasRef.current) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const labels = data.map(d => {
      const date = new Date(d.time * 1000);
      if (period === '1d' || period === '5d') {
        return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
      }
      return date.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: period.includes('y') ? '2-digit' : undefined });
    });

    const prices = data.map(d => d.close);
    const isPositive = prices[prices.length - 1] >= prices[0];
    const lineColor = isPositive ? '#00d4aa' : '#ff4757';
    const fillColor = isPositive ? 'rgba(0, 212, 170, 0.1)' : 'rgba(255, 71, 87, 0.1)';

    chartRef.current = new Chart(canvasRef.current, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: symbol,
          data: prices,
          borderColor: lineColor,
          backgroundColor: fillColor,
          borderWidth: 2,
          fill: true,
          tension: 0.3,
          pointRadius: data.length > 60 ? 0 : 3,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: lineColor,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#1a1d2e',
            titleColor: '#8b92b2',
            bodyColor: '#ffffff',
            borderColor: '#2d3150',
            borderWidth: 1,
            callbacks: {
              label: (ctx) => ` ₺${ctx.raw?.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`,
            }
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(255,255,255,0.05)' },
            ticks: {
              color: '#8b92b2',
              maxTicksLimit: 8,
              font: { size: 11 }
            }
          },
          y: {
            grid: { color: 'rgba(255,255,255,0.05)' },
            ticks: {
              color: '#8b92b2',
              font: { size: 11 },
              callback: (v) => '₺' + v.toLocaleString('tr-TR')
            },
            position: 'right'
          }
        }
      }
    });

    return () => chartRef.current?.destroy();
  }, [data, period, symbol]);

  return (
    <div className="chart-container">
      <div className="chart-periods">
        {PERIODS.map(p => (
          <button
            key={p.key}
            className={`period-btn ${period === p.key ? 'active' : ''}`}
            onClick={() => onPeriodChange(p.key)}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="chart-canvas-wrapper">
        {!data ? (
          <div className="chart-loading">
            <div className="spinner small"></div>
            <span>Grafik yükleniyor...</span>
          </div>
        ) : (
          <canvas ref={canvasRef}></canvas>
        )}
      </div>
    </div>
  );
}
