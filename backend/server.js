/**
 * BIST 100 Tracker - Backend Server
 * Veri Sağlayıcı: Yahoo Finance (ücretsiz, gecikmeli ~15dk)
 * Alternatif: Finnhub (ücretsiz tier, websocket destekli)
 * 
 * Kurulum: npm install
 * Çalıştırma: node server.js veya npm start
 */

const express = require('express');
const cors = require('cors');
const http = require('http');
const WebSocket = require('ws');
const axios = require('axios');
const NodeCache = require('node-cache');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Cache: 60 saniye TTL (Yahoo Finance rate limit koruması)
const cache = new NodeCache({ stdTTL: 60 });

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));
app.use(express.json());

// ─── BIST 100 Sembolleri ───────────────────────────────────────────────────────
// Yahoo Finance için .IS uzantısı gereklidir (örn: THYAO.IS)
const BIST100_SYMBOLS = [
  'ACSEL','ADEL','ADESE','AEFES','AGESA','AGHOL','AHGAZ','AKBNK',
  'AKCNS','AKENR','AKFEN','AKGRT','AKSA','AKSEN','AKSGY','AKSUE',
  'AKYHO','ALARK','ALBRK','ALGYO','ALKIM','ALTIN','ANAXA','ANELE',
  'ANHYT','ANSGR','ARASE','ARCLK','ARDYZ','ARENA','ARSAN','ASELS',
  'ASGYO','ASTOR','AVPGY','AYDEM','AYEN','AYGAZ','AZTEK','BAGFS',
  'BAKAB','BANVT','BERA','BFREN','BIENY','BIMAS','BIOEN','BIZIM',
  'BJKAS','BOBET','BORSK','BOSSA','BRISA','BRKO','BRSAN','BRYAT',
  'BSOKE','BTCIM','BUCIM','BURCE','BURVA','BVSAN','CANTE','CCOLA',
  'CELHA','CEMAS','CEMTS','CIMSA','CLEBI','COSMO','CRDFA','CRFSA',
  'CUSAN','CVKMD','CWENE','DARDL','DENGE','DERHL','DEVA','DGATE',
  'DGGYO','DGNMO','DITAS','DMSAS','DNISI','DOAS','DOBUR','DOCTR',
  'DOGUB','DOHOL','DURDO','DYOBY','DZGYO','ECILC','ECZYT','EGGUB',
  'EGPRO','EGSER','EKGYO','EMKEL','EMNIS','ENERY','ENKAI','ENSEN',
  'EPLAS','ERBOS','ERCB','ERENR','ERSU','ESCAR','ESCOM','ESEN',
  'ETILR','ETYAT','EUHOL','EUPWR','EUREN','EUYO','FADE','FENER',
  'FLAP','FMIZP','FONET','FORMT','FORTE','FROTO','FZLGY','GARAN',
  'GARFA','GENTS','GEREL','GESAN','GLBMD','GLCVY','GLYHO','GMTAS',
  'GOKNR','GOLTS','GOODY','GOZDE','GRSEL','GRTHO','GRTRK','GUBRF',
  'GWIND','GZNMI','HALKB','HATEK','HDFGS','HEDEF','HEKTS','HLGYO',
  'HTTBT','HUBVC','HUNER','HURGZ','ICBCT','ICUGS','IDEAS','IDGYO',
  'IEYHO','IHAAS','IHEVA','IHGZT','IHLAS','IHLGM','IHYAY','INDES',
  'INFO','INTEM','INVEO','IPEKE','ISATR','ISBIR','ISCTR','ISFIN',
  'ISGSY','ISGYO','ISMEN','ISYAT','ITTFH','IZFAS','IZINV','IZMDC',
  'JANTS','KAPLM','KAREL','KARTN','KATMR','KAYSE','KCAER','KCHOL',
  'KENT','KERVT','KFEIN','KGYO','KIMMR','KLGYO','KLKIM','KLMSN',
  'KLNMA','KLRHO','KORDS','KOTON','KRDMA','KRDMB','KRDMD','KRONT',
  'KRPLS','KRSTL','KRTEK','KSTUR','KTLEV','KTSKR','KUTNF','KUVVA',
  'KZBGY','LIDER','LIDFA','LINK','LKMNH','LOGO','LRSHO','LUKSK',
  'MAALT','MAGEN','MAKIM','MAKTK','MANAS','MPARK','MRSHL','MTRKS',
  'MZHLD','NATEN','NETAS','NIBAS','NIDUG','NTHOL','NTTUR','NUGYO',
  'NUHCM','OBAMS','ODAS','ODINE','OFSYM','ONCSM','ORCAY','ORGE',
  'OTKAR','OYAKC','OZGYO','OZKGY','OZRDN','PAMEL','PAPIL','PARSN',
  'PEHOL','PEKGY','PENGD','PENTA','PETKM','PETUN','PGSUS','PINSU',
  'PKART','PKENT','PLTUR','POLTK','PRDGS','PRKAB','PRKME','PRZMA',
  'PSDTC','RTALB','RUBNS','RYSAS','SAFKR','SAHOL','SAMAT','SANEL',
  'SANFM','SANKO','SARKY','SASA','SAYAS','SDTTR','SELEC','SELGD',
  'SELVA','SEYKM','SILVR','SISE','SKBNK','SKTAS','SMART','SNGYO',
  'SNICA','SNKRN','SODSN','SOKM','SONME','SRVGY','SUMAS','SUWEN',
  'TARKM','TAVHL','TBORG','TCELL','TDGYO','TEKTU','TETMT','THYAO',
  'TIRE','TKFEN','TKNSA','TLMAN','TOASO','TRCAS','TRGYO','TRILC',
  'TSKB','TSPOR','TTKOM','TTRAK','TUCLK','TUKAS','TUPRS','TUREX',
  'TURGG','TURSG','ULUUN','ULVAC','USDTR','VAKBN','VAKFN','VAKKO',
  'VBTYZ','VERTU','VESBE','VESTL','VKGYO','VKING','YAPRK','YAYLA',
  'YBTAS','YEOTK','YESIL','YGGYO','YGYO','YKSLN','YLDZT','YUNSA',
  'YYAPI','ZEDUR','ZOREN','ZRGYO',
  // BIST 100'ün ana 30 endeks hisseleri (öncelikli)
  'AKBNK','ARCLK','ASELS','BIMAS','CCOLA','DOHOL','EKGYO',
  'FROTO','GARAN','HALKB','ISCTR','KCHOL','KRDMD','PETKM',
  'PGSUS','SAHOL','SASA','SISE','THYAO','TKFEN','TOASO',
  'TTKOM','TTRAK','TUPRS','VAKBN','VESTL'
].filter((v, i, a) => a.indexOf(v) === i); // unique

// ─── Veri Sağlayıcı: Yahoo Finance ────────────────────────────────────────────
async function fetchYahooFinance(symbols) {
  const yahooSymbols = symbols.map(s => `${s}.IS`).join(',');
  const url = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${yahooSymbols}&fields=symbol,shortName,regularMarketPrice,regularMarketChange,regularMarketChangePercent,regularMarketPreviousClose,regularMarketOpen,regularMarketVolume,marketCap,fiftyTwoWeekHigh,fiftyTwoWeekLow`;
  
  const response = await axios.get(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0',
      'Accept': 'application/json',
    },
    timeout: 10000
  });
  
  return response.data?.quoteResponse?.result || [];
}

async function fetchYahooHistory(symbol, period = '1mo', interval = '1d') {
  const yahooSymbol = `${symbol}.IS`;
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${yahooSymbol}?period1=${getUnixTimestamp(period)}&period2=${Math.floor(Date.now()/1000)}&interval=${interval}`;
  
  const response = await axios.get(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' },
    timeout: 10000
  });
  
  const result = response.data?.chart?.result?.[0];
  if (!result) return null;
  
  const timestamps = result.timestamp;
  const closes = result.indicators?.quote?.[0]?.close;
  const opens = result.indicators?.quote?.[0]?.open;
  const highs = result.indicators?.quote?.[0]?.high;
  const lows = result.indicators?.quote?.[0]?.low;
  const volumes = result.indicators?.quote?.[0]?.volume;
  
  return timestamps.map((t, i) => ({
    time: t,
    open: opens?.[i],
    high: highs?.[i],
    low: lows?.[i],
    close: closes?.[i],
    volume: volumes?.[i],
  })).filter(d => d.close !== null && d.close !== undefined);
}

function getUnixTimestamp(period) {
  const now = Date.now();
  const map = {
    '1d': now - 86400000,
    '5d': now - 5 * 86400000,
    '1mo': now - 30 * 86400000,
    '3mo': now - 90 * 86400000,
    '6mo': now - 180 * 86400000,
    '1y': now - 365 * 86400000,
    '2y': now - 2 * 365 * 86400000,
    '5y': now - 5 * 365 * 86400000,
  };
  return Math.floor((map[period] || map['1mo']) / 1000);
}

function getPeriodInterval(period) {
  const map = {
    '1d': '5m',
    '5d': '15m',
    '1mo': '1d',
    '3mo': '1d',
    '6mo': '1wk',
    '1y': '1wk',
    '2y': '1mo',
    '5y': '1mo',
  };
  return map[period] || '1d';
}

// ─── Finnhub (alternatif, API key gerekli) ────────────────────────────────────
async function fetchFinnhub(symbol) {
  const apiKey = process.env.FINNHUB_API_KEY;
  if (!apiKey) return null;
  
  // Finnhub Borsa İstanbul için "I:" prefix kullanır
  const fSymbol = `I:${symbol}`;
  const url = `https://finnhub.io/api/v1/quote?symbol=${fSymbol}&token=${apiKey}`;
  
  try {
    const response = await axios.get(url, { timeout: 5000 });
    return response.data;
  } catch {
    return null;
  }
}

// ─── API Endpoints ─────────────────────────────────────────────────────────────

// Tüm BIST 100 hisseleri (önce cache kontrol)
app.get('/api/stocks', async (req, res) => {
  try {
    const cacheKey = 'all_stocks';
    const cached = cache.get(cacheKey);
    if (cached) return res.json({ data: cached, source: 'cache' });
    
    // Yahoo Finance'dan batch olarak çek (max 100 sembol)
    const chunks = [];
    const chunkSize = 50;
    for (let i = 0; i < BIST100_SYMBOLS.length; i += chunkSize) {
      chunks.push(BIST100_SYMBOLS.slice(i, i + chunkSize));
    }
    
    const results = await Promise.all(chunks.map(chunk => fetchYahooFinance(chunk)));
    const allData = results.flat().map(stock => ({
      symbol: stock.symbol?.replace('.IS', ''),
      name: stock.shortName || stock.symbol,
      price: stock.regularMarketPrice,
      change: stock.regularMarketChange,
      changePercent: stock.regularMarketChangePercent,
      prevClose: stock.regularMarketPreviousClose,
      open: stock.regularMarketOpen,
      volume: stock.regularMarketVolume,
      marketCap: stock.marketCap,
      high52w: stock.fiftyTwoWeekHigh,
      low52w: stock.fiftyTwoWeekLow,
      updatedAt: new Date().toISOString(),
    }));
    
    cache.set(cacheKey, allData);
    res.json({ data: allData, source: 'yahoo_finance', delay: '15min' });
  } catch (error) {
    console.error('Stocks fetch error:', error.message);
    res.status(500).json({ error: 'Veri alınamadı', detail: error.message });
  }
});

// Tek hisse detayı
app.get('/api/stocks/:symbol', async (req, res) => {
  try {
    const symbol = req.params.symbol.toUpperCase();
    const cacheKey = `stock_${symbol}`;
    const cached = cache.get(cacheKey);
    if (cached) return res.json({ data: cached, source: 'cache' });
    
    const [yahooData] = await fetchYahooFinance([symbol]);
    if (!yahooData) return res.status(404).json({ error: 'Hisse bulunamadı' });
    
    const data = {
      symbol: yahooData.symbol?.replace('.IS', ''),
      name: yahooData.shortName,
      price: yahooData.regularMarketPrice,
      change: yahooData.regularMarketChange,
      changePercent: yahooData.regularMarketChangePercent,
      prevClose: yahooData.regularMarketPreviousClose,
      open: yahooData.regularMarketOpen,
      volume: yahooData.regularMarketVolume,
      marketCap: yahooData.marketCap,
      high52w: yahooData.fiftyTwoWeekHigh,
      low52w: yahooData.fiftyTwoWeekLow,
      updatedAt: new Date().toISOString(),
    };
    
    cache.set(cacheKey, data, 30); // 30 saniye cache
    res.json({ data, source: 'yahoo_finance', delay: '15min' });
  } catch (error) {
    res.status(500).json({ error: 'Veri alınamadı', detail: error.message });
  }
});

// Grafik verisi
app.get('/api/stocks/:symbol/history', async (req, res) => {
  try {
    const symbol = req.params.symbol.toUpperCase();
    const period = req.query.period || '1mo';
    const interval = req.query.interval || getPeriodInterval(period);
    const cacheKey = `history_${symbol}_${period}_${interval}`;
    
    const cached = cache.get(cacheKey);
    if (cached) return res.json({ data: cached, source: 'cache' });
    
    const data = await fetchYahooHistory(symbol, period, interval);
    if (!data) return res.status(404).json({ error: 'Grafik verisi bulunamadı' });
    
    // Günlük veriler için 1 saat, dakikalık için 5 dakika cache
    const cacheTTL = interval.includes('m') ? 300 : 3600;
    cache.set(cacheKey, data, cacheTTL);
    
    res.json({ data, source: 'yahoo_finance', period, interval });
  } catch (error) {
    res.status(500).json({ error: 'Grafik verisi alınamadı', detail: error.message });
  }
});

// BIST 100 endeks verisi
app.get('/api/index/bist100', async (req, res) => {
  try {
    const cacheKey = 'bist100_index';
    const cached = cache.get(cacheKey);
    if (cached) return res.json({ data: cached });
    
    const [indexData] = await fetchYahooFinance(['^XU100']); // BIST 100 endeks sembolü
    if (!indexData) return res.status(404).json({ error: 'Endeks verisi bulunamadı' });
    
    const data = {
      symbol: 'BIST100',
      price: indexData.regularMarketPrice,
      change: indexData.regularMarketChange,
      changePercent: indexData.regularMarketChangePercent,
      prevClose: indexData.regularMarketPreviousClose,
      updatedAt: new Date().toISOString(),
    };
    
    cache.set(cacheKey, data, 60);
    res.json({ data, source: 'yahoo_finance' });
  } catch (error) {
    res.status(500).json({ error: 'Endeks verisi alınamadı' });
  }
});

// Sembol listesi
app.get('/api/symbols', (req, res) => {
  res.json({ symbols: BIST100_SYMBOLS, count: BIST100_SYMBOLS.length });
});

// ─── WebSocket: Canlı Güncelleme (HTTP Polling via WS) ────────────────────────
const wsClients = new Map(); // client -> { symbols, interval }

wss.on('connection', (ws) => {
  console.log('WebSocket bağlantı açıldı');
  let updateInterval = null;
  
  ws.on('message', async (message) => {
    try {
      const { action, symbols, period } = JSON.parse(message);
      
      if (action === 'subscribe') {
        const targetSymbols = symbols?.length ? symbols : BIST100_SYMBOLS.slice(0, 30);
        
        // Hemen ilk veriyi gönder
        const data = await fetchYahooFinance(targetSymbols);
        ws.send(JSON.stringify({ type: 'update', data: data.map(s => ({
          symbol: s.symbol?.replace('.IS', ''),
          price: s.regularMarketPrice,
          change: s.regularMarketChange,
          changePercent: s.regularMarketChangePercent,
          updatedAt: new Date().toISOString(),
        })) }));
        
        // Belirli aralıklarla güncelle (60 saniye - Yahoo rate limit)
        if (updateInterval) clearInterval(updateInterval);
        updateInterval = setInterval(async () => {
          if (ws.readyState !== WebSocket.OPEN) return;
          try {
            const freshData = await fetchYahooFinance(targetSymbols);
            ws.send(JSON.stringify({ type: 'update', data: freshData.map(s => ({
              symbol: s.symbol?.replace('.IS', ''),
              price: s.regularMarketPrice,
              change: s.regularMarketChange,
              changePercent: s.regularMarketChangePercent,
              updatedAt: new Date().toISOString(),
            })) }));
          } catch (e) {
            ws.send(JSON.stringify({ type: 'error', message: 'Güncelleme başarısız' }));
          }
        }, 60000); // 60 saniyede bir
      }
      
      if (action === 'unsubscribe') {
        if (updateInterval) clearInterval(updateInterval);
      }
    } catch (e) {
      ws.send(JSON.stringify({ type: 'error', message: 'Geçersiz mesaj' }));
    }
  });
  
  ws.on('close', () => {
    if (updateInterval) clearInterval(updateInterval);
    console.log('WebSocket bağlantı kapandı');
  });
});

// ─── Server Start ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`✅ BIST 100 API Server: http://localhost:${PORT}`);
  console.log(`✅ WebSocket Server: ws://localhost:${PORT}`);
  console.log(`📊 Veri Kaynağı: Yahoo Finance (15dk gecikmeli)`);
  if (process.env.FINNHUB_API_KEY) {
    console.log(`📊 Finnhub API: Aktif (alternatif kaynak)`);
  }
});
