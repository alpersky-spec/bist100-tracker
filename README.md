# 📈 BIST 100 Tracker

Borsa İstanbul BIST 100 endeksindeki tüm hisseler için anlık fiyat takibi ve grafik görselleştirmesi sunan modern web uygulaması.

---

## 🗂️ Proje Yapısı

```
bist100/
├── backend/                # Node.js + Express API sunucusu
│   ├── server.js           # Ana sunucu dosyası
│   ├── package.json
│   ├── .env.example        # Ortam değişkenleri örneği
│   └── Dockerfile
├── frontend/               # React.js uygulaması
│   ├── src/
│   │   ├── App.jsx         # Ana uygulama bileşeni
│   │   ├── App.css         # Stil dosyası
│   │   ├── components/
│   │   │   ├── StockTable.jsx    # Hisse listesi tablosu
│   │   │   ├── StockChart.jsx    # Chart.js grafik bileşeni
│   │   │   ├── StockDetail.jsx   # Hisse detay sayfası
│   │   │   └── IndexBar.jsx      # Endeks + arama çubuğu
│   │   ├── hooks/
│   │   │   └── useWebSocket.js   # WS bağlantı hook'u
│   │   └── services/
│   │       └── api.js            # HTTP istek servisi
│   ├── public/index.html
│   ├── package.json
│   ├── .env.example
│   └── Dockerfile
└── docker-compose.yml      # Docker ile tam kurulum
```

---

## 📡 Veri Sağlayıcılar

### 1. Yahoo Finance (Varsayılan — Ücretsiz, API Key Gerekmez)
- **Gecikme:** ~15 dakika
- **Limitler:** Agresif kullanımda IP kısıtlaması olabilir
- **Kullanım:** Tüm BIST hisseleri için `.IS` uzantısıyla çalışır (örn. `THYAO.IS`)
- **Endeks sembolü:** `^XU100`
- **Referans:** https://finance.yahoo.com

### 2. Finnhub (Alternatif — Ücretsiz tier, API Key Gerekli)
- **Gecikme:** Ücretsiz planda gecikmeli; ücretli planlarda gerçek zamanlı
- **Limit:** Ücretsiz: 60 istek/dakika
- **Kayıt:** https://finnhub.io/register
- **WebSocket:** Ücretli planlarda gerçek zamanlı tick verisi mevcut
- **Not:** Borsa İstanbul için `I:SEMBOL` formatı kullanılır

### 3. Alpha Vantage (Alternatif — Ücretsiz tier, API Key Gerekli)
- **Gecikme:** Gecikmeli
- **Limit:** Ücretsiz: 25 istek/gün, 500 istek/ay
- **Kayıt:** https://www.alphavantage.co/support/#api-key

### 4. Borsa İstanbul Resmi API
- **Durum:** Kamuya açık resmi REST API bulunmamaktadır
- **Alternatif:** Üçüncü taraf BIST veri sağlayıcılar (Matriks, Foreks vb.) ticari lisans gerektirir

---

## ⚡ Canlı Veri Güncelleme Mimarisi

```
Frontend (React)
    │
    ├─ HTTP GET /api/stocks       → İlk veri yükleme
    │
    └─ WebSocket ws://localhost:5000
           │
           ├─ subscribe { symbols: [...] }
           │
           └─ Backend her 60 saniyede Yahoo Finance'dan çeker
                    ve değişen fiyatları push eder
```

**Not:** Yahoo Finance gerçek zamanlı WebSocket sunmaz. Bu uygulama, backend'de Yahoo Finance'ı HTTP polling ile sorgulayıp sonuçları WebSocket üzerinden frontend'e iletir (HTTP-pull → WS-push hibrit yaklaşım).

Gerçek zamanlı WebSocket için **Finnhub** ücretli plan veya **Borsa İstanbul lisanslı veri** gereklidir.

---

## 🛠️ Kurulum

### Gereksinimler
- Node.js >= 18
- npm >= 9

### Manuel Kurulum

#### 1. Backend
```bash
cd backend
cp .env.example .env
# .env dosyasını düzenleyin (opsiyonel: Finnhub API key ekleyin)
npm install
npm start
# → http://localhost:5000
```

#### 2. Frontend
```bash
cd frontend
cp .env.example .env
# .env içinde REACT_APP_API_URL=http://localhost:5000/api olduğundan emin olun
npm install
npm start
# → http://localhost:3000
```

### Docker ile Kurulum (Önerilen)
```bash
# Proje kökünde:
docker-compose up --build

# Frontend: http://localhost:3000
# Backend API: http://localhost:5000
```

---

## 🔑 API Anahtarı Yapılandırması

`backend/.env` dosyasını oluşturun:

```env
PORT=5000
FRONTEND_URL=http://localhost:3000

# Opsiyonel - Finnhub (ücretsiz, 60 req/dk)
FINNHUB_API_KEY=your_key_here

# Opsiyonel - Alpha Vantage (ücretsiz, 25 req/gün)
ALPHA_VANTAGE_API_KEY=your_key_here
```

---

## 📊 API Referansı

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/api/stocks` | Tüm hisseler (batch) |
| GET | `/api/stocks/:symbol` | Tek hisse detayı |
| GET | `/api/stocks/:symbol/history?period=1mo` | Grafik verisi |
| GET | `/api/index/bist100` | BIST 100 endeks değeri |
| GET | `/api/symbols` | Tüm sembol listesi |
| WS | `ws://localhost:5000` | Canlı güncelleme |

### Desteklenen Period Değerleri
`1d`, `5d`, `1mo`, `3mo`, `6mo`, `1y`, `2y`, `5y`

---

## 🎨 Özellikler

- ✅ BIST 100 tüm hisseleri liste görünümü
- ✅ Sembol veya şirket adıyla arama
- ✅ Fiyat / değişim / hacim / piyasa değeri gösterimi
- ✅ Sıralama (tüm kolonlar)
- ✅ WebSocket üzerinden 60 saniyede bir otomatik güncelleme
- ✅ Hisse detay sayfası (1G / 1A / 1Y / 5Y grafik)
- ✅ Chart.js ile interaktif fiyat grafikleri
- ✅ 52 hafta yüksek/düşük, açılış fiyatı istatistikleri
- ✅ Tam responsive tasarım (mobil uyumlu)
- ✅ Dark theme

---

## ⚠️ Önemli Notlar

1. **Yasal Uyarı:** Bu uygulama yatırım tavsiyesi vermez. Veriler gecikmeli olabilir.
2. **Yahoo Finance:** Resmi API değildir; ToS değişikliklerine karşı kırılgan olabilir.
3. **Rate Limiting:** Yahoo Finance için önbellek (cache) 60 saniye tutulmaktadır.
4. **Gerçek Zamanlı Veri:** Borsa saatleri dışında fiyatlar güncellenmez (10:00–18:00 TSİ).

---

## 🔄 Geliştirme Önerileri

- **Gerçek zamanlı veri** için Finnhub ücretli plan veya Matriks veri aboneliği alınabilir
- **Haber entegrasyonu** için Finnhub News API kullanılabilir (ücretsiz tier mevcut)
- **Portföy takibi** için localStorage veya bir veritabanı (PostgreSQL/MongoDB) eklenebilir
- **TradingView Widget** ile daha gelişmiş grafik altyapısı sağlanabilir (ücretsiz embed mevcut)

---

## 📦 Kullanılan Teknolojiler

| Katman | Teknoloji |
|--------|-----------|
| Backend | Node.js, Express, ws, axios, node-cache |
| Frontend | React 18, Chart.js |
| Veri | Yahoo Finance (gecikmeli), Finnhub (opsiyonel) |
| Konteyner | Docker, Docker Compose, Nginx |
