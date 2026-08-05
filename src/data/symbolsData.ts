import { SecurityType, CountryRegion } from '../types';

export interface SecurityPreset {
  symbol: string;
  name: string;
  securityType: SecurityType;
  country: CountryRegion;
  exchange: string;
  flag: string;
  currency: string;
  isOptionTemplate?: boolean;
}

export const COUNTRY_CONFIGS: Record<CountryRegion, { name: string; flag: string; defaultExchange: string }> = {
  US: { name: 'United States', flag: '🇺🇸', defaultExchange: 'NASDAQ / NYSE' },
  India: { name: 'India', flag: '🇮🇳', defaultExchange: 'NSE / BSE' },
  UK: { name: 'United Kingdom', flag: '🇬🇧', defaultExchange: 'LSE' },
  Germany: { name: 'Germany', flag: '🇩🇪', defaultExchange: 'XETRA' },
  France: { name: 'France', flag: '🇫🇷', defaultExchange: 'Euronext Paris' },
  Japan: { name: 'Japan', flag: '🇯🇵', defaultExchange: 'TSE' },
  'Hong Kong': { name: 'Hong Kong', flag: '🇭🇰', defaultExchange: 'HKEX' },
  Australia: { name: 'Australia', flag: '🇦🇺', defaultExchange: 'ASX' },
  Canada: { name: 'Canada', flag: '🇨🇦', defaultExchange: 'TSX' },
  Global: { name: 'Global / Multi-Market', flag: '🌐', defaultExchange: 'OTC / FX / Crypto' },
};

export const SECURITY_PRESETS: SecurityPreset[] = [
  // --- UNITED STATES ---
  // Stocks & Options
  { symbol: 'NVDA', name: 'NVIDIA Corporation', securityType: 'Stock', country: 'US', exchange: 'NASDAQ', flag: '🇺🇸', currency: 'USD' },
  { symbol: 'AAPL', name: 'Apple Inc.', securityType: 'Stock', country: 'US', exchange: 'NASDAQ', flag: '🇺🇸', currency: 'USD' },
  { symbol: 'TSLA', name: 'Tesla, Inc.', securityType: 'Stock', country: 'US', exchange: 'NASDAQ', flag: '🇺🇸', currency: 'USD' },
  { symbol: 'MSFT', name: 'Microsoft Corp', securityType: 'Stock', country: 'US', exchange: 'NASDAQ', flag: '🇺🇸', currency: 'USD' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', securityType: 'Stock', country: 'US', exchange: 'NASDAQ', flag: '🇺🇸', currency: 'USD' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', securityType: 'Stock', country: 'US', exchange: 'NASDAQ', flag: '🇺🇸', currency: 'USD' },
  { symbol: 'META', name: 'Meta Platforms Inc.', securityType: 'Stock', country: 'US', exchange: 'NASDAQ', flag: '🇺🇸', currency: 'USD' },
  { symbol: 'AMD', name: 'Advanced Micro Devices', securityType: 'Stock', country: 'US', exchange: 'NASDAQ', flag: '🇺🇸', currency: 'USD' },
  { symbol: 'PLTR', name: 'Palantir Technologies', securityType: 'Stock', country: 'US', exchange: 'NYSE', flag: '🇺🇸', currency: 'USD' },
  { symbol: 'COIN', name: 'Coinbase Global', securityType: 'Stock', country: 'US', exchange: 'NASDAQ', flag: '🇺🇸', currency: 'USD' },
  { symbol: 'JPM', name: 'JPMorgan Chase & Co.', securityType: 'Stock', country: 'US', exchange: 'NYSE', flag: '🇺🇸', currency: 'USD' },
  { symbol: 'BRK.B', name: 'Berkshire Hathaway B', securityType: 'Stock', country: 'US', exchange: 'NYSE', flag: '🇺🇸', currency: 'USD' },
  // US Options
  { symbol: 'TSLA 250C', name: 'Tesla $250 Call Option', securityType: 'Option', country: 'US', exchange: 'CBOE', flag: '🇺🇸', currency: 'USD', isOptionTemplate: true },
  { symbol: 'NVDA 130C', name: 'Nvidia $130 Call Option', securityType: 'Option', country: 'US', exchange: 'CBOE', flag: '🇺🇸', currency: 'USD', isOptionTemplate: true },
  { symbol: 'SPY 540P', name: 'SPDR S&P500 $540 Put Option', securityType: 'Option', country: 'US', exchange: 'CBOE', flag: '🇺🇸', currency: 'USD', isOptionTemplate: true },
  { symbol: 'QQQ 480C', name: 'Nasdaq QQQ $480 Call Option', securityType: 'Option', country: 'US', exchange: 'CBOE', flag: '🇺🇸', currency: 'USD', isOptionTemplate: true },
  { symbol: 'AAPL 230C', name: 'Apple $230 Call Option', securityType: 'Option', country: 'US', exchange: 'CBOE', flag: '🇺🇸', currency: 'USD', isOptionTemplate: true },
  // US ETFs & Indices
  { symbol: 'SPY', name: 'SPDR S&P 500 ETF Trust', securityType: 'ETF', country: 'US', exchange: 'NYSE Arca', flag: '🇺🇸', currency: 'USD' },
  { symbol: 'QQQ', name: 'Invesco QQQ Trust (Nasdaq-100)', securityType: 'ETF', country: 'US', exchange: 'NASDAQ', flag: '🇺🇸', currency: 'USD' },
  { symbol: 'IWM', name: 'iShares Russell 2000 ETF', securityType: 'ETF', country: 'US', exchange: 'NYSE Arca', flag: '🇺🇸', currency: 'USD' },
  { symbol: 'NQ', name: 'Nasdaq-100 E-mini Futures', securityType: 'Index', country: 'US', exchange: 'CME', flag: '🇺🇸', currency: 'USD' },
  { symbol: 'ES', name: 'S&P 500 E-mini Futures', securityType: 'Index', country: 'US', exchange: 'CME', flag: '🇺🇸', currency: 'USD' },

  // --- INDIA ---
  // Indian Stocks
  { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', securityType: 'Stock', country: 'India', exchange: 'NSE', flag: '🇮🇳', currency: 'INR' },
  { symbol: 'TCS', name: 'Tata Consultancy Services', securityType: 'Stock', country: 'India', exchange: 'NSE', flag: '🇮🇳', currency: 'INR' },
  { symbol: 'INFY', name: 'Infosys Limited', securityType: 'Stock', country: 'India', exchange: 'NSE', flag: '🇮🇳', currency: 'INR' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank Limited', securityType: 'Stock', country: 'India', exchange: 'NSE', flag: '🇮🇳', currency: 'INR' },
  { symbol: 'ICICIBANK', name: 'ICICI Bank Limited', securityType: 'Stock', country: 'India', exchange: 'NSE', flag: '🇮🇳', currency: 'INR' },
  { symbol: 'TATAMOTORS', name: 'Tata Motors Ltd', securityType: 'Stock', country: 'India', exchange: 'NSE', flag: '🇮🇳', currency: 'INR' },
  { symbol: 'SBIN', name: 'State Bank of India', securityType: 'Stock', country: 'India', exchange: 'NSE', flag: '🇮🇳', currency: 'INR' },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd', securityType: 'Stock', country: 'India', exchange: 'NSE', flag: '🇮🇳', currency: 'INR' },
  // Indian Options & Indices
  { symbol: 'NIFTY', name: 'Nifty 50 Index', securityType: 'Index', country: 'India', exchange: 'NSE', flag: '🇮🇳', currency: 'INR' },
  { symbol: 'BANKNIFTY', name: 'Nifty Bank Index', securityType: 'Index', country: 'India', exchange: 'NSE', flag: '🇮🇳', currency: 'INR' },
  { symbol: 'NIFTY 24500 CE', name: 'Nifty 24,500 Call Option (CE)', securityType: 'Option', country: 'India', exchange: 'NSE', flag: '🇮🇳', currency: 'INR', isOptionTemplate: true },
  { symbol: 'BANKNIFTY 52000 PE', name: 'BankNifty 52,000 Put Option (PE)', securityType: 'Option', country: 'India', exchange: 'NSE', flag: '🇮🇳', currency: 'INR', isOptionTemplate: true },
  { symbol: 'RELIANCE 3100 CE', name: 'Reliance 3100 Call Option (CE)', securityType: 'Option', country: 'India', exchange: 'NSE', flag: '🇮🇳', currency: 'INR', isOptionTemplate: true },

  // --- UNITED KINGDOM ---
  { symbol: 'SHEL', name: 'Shell plc', securityType: 'Stock', country: 'UK', exchange: 'LSE', flag: '🇬🇧', currency: 'GBP' },
  { symbol: 'AZN', name: 'AstraZeneca plc', securityType: 'Stock', country: 'UK', exchange: 'LSE', flag: '🇬🇧', currency: 'GBP' },
  { symbol: 'HSBC', name: 'HSBC Holdings plc', securityType: 'Stock', country: 'UK', exchange: 'LSE', flag: '🇬🇧', currency: 'GBP' },
  { symbol: 'BP', name: 'BP plc', securityType: 'Stock', country: 'UK', exchange: 'LSE', flag: '🇬🇧', currency: 'GBP' },
  { symbol: 'ULVR', name: 'Unilever PLC', securityType: 'Stock', country: 'UK', exchange: 'LSE', flag: '🇬🇧', currency: 'GBP' },
  { symbol: 'UK100', name: 'FTSE 100 Index', securityType: 'Index', country: 'UK', exchange: 'LSE', flag: '🇬🇧', currency: 'GBP' },

  // --- GERMANY ---
  { symbol: 'SAP', name: 'SAP SE', securityType: 'Stock', country: 'Germany', exchange: 'XETRA', flag: '🇩🇪', currency: 'EUR' },
  { symbol: 'SIE', name: 'Siemens AG', securityType: 'Stock', country: 'Germany', exchange: 'XETRA', flag: '🇩🇪', currency: 'EUR' },
  { symbol: 'ALV', name: 'Allianz SE', securityType: 'Stock', country: 'Germany', exchange: 'XETRA', flag: '🇩🇪', currency: 'EUR' },
  { symbol: 'MBG', name: 'Mercedes-Benz Group AG', securityType: 'Stock', country: 'Germany', exchange: 'XETRA', flag: '🇩🇪', currency: 'EUR' },
  { symbol: 'GER40', name: 'DAX 40 Index', securityType: 'Index', country: 'Germany', exchange: 'XETRA', flag: '🇩🇪', currency: 'EUR' },

  // --- FRANCE ---
  { symbol: 'MC', name: 'LVMH Moët Hennessy', securityType: 'Stock', country: 'France', exchange: 'Euronext Paris', flag: '🇫🇷', currency: 'EUR' },
  { symbol: 'TTE', name: 'TotalEnergies SE', securityType: 'Stock', country: 'France', exchange: 'Euronext Paris', flag: '🇫🇷', currency: 'EUR' },
  { symbol: 'OR', name: "L'Oréal S.A.", securityType: 'Stock', country: 'France', exchange: 'Euronext Paris', flag: '🇫🇷', currency: 'EUR' },
  { symbol: 'FRA40', name: 'CAC 40 Index', securityType: 'Index', country: 'France', exchange: 'Euronext Paris', flag: '🇫🇷', currency: 'EUR' },

  // --- JAPAN ---
  { symbol: '7203.T', name: 'Toyota Motor Corporation', securityType: 'Stock', country: 'Japan', exchange: 'TSE', flag: '🇯🇵', currency: 'JPY' },
  { symbol: '9984.T', name: 'SoftBank Group Corp.', securityType: 'Stock', country: 'Japan', exchange: 'TSE', flag: '🇯🇵', currency: 'JPY' },
  { symbol: '6758.T', name: 'Sony Group Corporation', securityType: 'Stock', country: 'Japan', exchange: 'TSE', flag: '🇯🇵', currency: 'JPY' },
  { symbol: 'JP225', name: 'Nikkei 225 Index', securityType: 'Index', country: 'Japan', exchange: 'TSE', flag: '🇯🇵', currency: 'JPY' },

  // --- HONG KONG / CHINA ---
  { symbol: '0700.HK', name: 'Tencent Holdings Ltd.', securityType: 'Stock', country: 'Hong Kong', exchange: 'HKEX', flag: '🇭🇰', currency: 'HKD' },
  { symbol: '9988.HK', name: 'Alibaba Group Holding', securityType: 'Stock', country: 'Hong Kong', exchange: 'HKEX', flag: '🇭🇰', currency: 'HKD' },
  { symbol: 'HK50', name: 'Hang Seng Index', securityType: 'Index', country: 'Hong Kong', exchange: 'HKEX', flag: '🇭🇰', currency: 'HKD' },

  // --- AUSTRALIA ---
  { symbol: 'BHP', name: 'BHP Group Limited', securityType: 'Stock', country: 'Australia', exchange: 'ASX', flag: '🇦🇺', currency: 'AUD' },
  { symbol: 'CBA', name: 'Commonwealth Bank of Australia', securityType: 'Stock', country: 'Australia', exchange: 'ASX', flag: '🇦🇺', currency: 'AUD' },
  { symbol: 'AUS200', name: 'S&P/ASX 200 Index', securityType: 'Index', country: 'Australia', exchange: 'ASX', flag: '🇦🇺', currency: 'AUD' },

  // --- CANADA ---
  { symbol: 'RY', name: 'Royal Bank of Canada', securityType: 'Stock', country: 'Canada', exchange: 'TSX', flag: '🇨🇦', currency: 'CAD' },
  { symbol: 'SHOP', name: 'Shopify Inc.', securityType: 'Stock', country: 'Canada', exchange: 'TSX', flag: '🇨🇦', currency: 'CAD' },

  // --- FOREX & CRYPTO & COMMODITIES (GLOBAL) ---
  { symbol: 'EUR/USD', name: 'Euro / US Dollar', securityType: 'Forex', country: 'Global', exchange: 'FX', flag: '🇪🇺🇺🇸', currency: 'USD' },
  { symbol: 'GBP/USD', name: 'British Pound / US Dollar', securityType: 'Forex', country: 'Global', exchange: 'FX', flag: '🇬🇧🇺🇸', currency: 'USD' },
  { symbol: 'USD/JPY', name: 'US Dollar / Japanese Yen', securityType: 'Forex', country: 'Global', exchange: 'FX', flag: '🇺🇸🇯🇵', currency: 'JPY' },
  { symbol: 'XAU/USD', name: 'Gold Spot / US Dollar', securityType: 'Commodity', country: 'Global', exchange: 'COMEX', flag: '🥇', currency: 'USD' },
  { symbol: 'USOIL', name: 'WTI Crude Oil Spot', securityType: 'Commodity', country: 'Global', exchange: 'NYMEX', flag: '🛢️', currency: 'USD' },
  { symbol: 'BTC/USDT', name: 'Bitcoin / Tether', securityType: 'Crypto', country: 'Global', exchange: 'BINANCE', flag: '₿', currency: 'USDT' },
  { symbol: 'ETH/USDT', name: 'Ethereum / Tether', securityType: 'Crypto', country: 'Global', exchange: 'BINANCE', flag: 'Ξ', currency: 'USDT' },
  { symbol: 'SOL/USDT', name: 'Solana / Tether', securityType: 'Crypto', country: 'Global', exchange: 'BINANCE', flag: '◎', currency: 'USDT' },
];

export function filterSymbols(
  searchQuery: string,
  countryFilter?: CountryRegion | 'ALL',
  typeFilter?: SecurityType | 'ALL'
): SecurityPreset[] {
  return SECURITY_PRESETS.filter((item) => {
    const matchesQuery =
      searchQuery.trim() === '' ||
      item.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCountry = !countryFilter || countryFilter === 'ALL' || item.country === countryFilter;
    const matchesType = !typeFilter || typeFilter === 'ALL' || item.securityType === typeFilter;

    return matchesQuery && matchesCountry && matchesType;
  });
}
