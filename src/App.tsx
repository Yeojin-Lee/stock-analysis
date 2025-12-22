import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import SearchBar from './components/SearchBar';
import StockChart from './components/StockChart';
import NewsWidget from './components/NewsWidget';
import RecommendationWidget from './components/RecommendationWidget';
import YouTubeWidget from './components/YouTubeWidget';
import { fetchStockData, type StockDataPoint } from './api/stockService';
import FinancialSummary from './components/FinancialSummary';
import { fetchFinancialData, type FinancialData } from './api/financialService';
import { getTickerDisplayName } from './utils/tickerUtils';

function App() {
  const [ticker, setTicker] = useState('005930.KS'); // Default: Samsung Electronics
  const [stockData, setStockData] = useState<StockDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | undefined>(undefined);
  const [dataSrc, setDataSrc] = useState<'api' | 'mock'>('mock');
  const [financialData, setFinancialData] = useState<FinancialData | null>(null);
  const [financialLoading, setFinancialLoading] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setFinancialLoading(true);
      setErrorMsg(undefined);

      const result = await fetchStockData(ticker);
      const finance = await fetchFinancialData(ticker);

      setFinancialData(finance);
      setFinancialLoading(false);

      setStockData(result.data);
      setDataSrc(result.source);
      if (result.source === 'mock' && result.error) {
        // Localize error message if needed
        const displayError = result.error.includes('Symbol not found')
          ? "존재하지 않는 종목입니다."
          : result.error;
        setErrorMsg(displayError);
      }

      setLoading(false);
    };

    // Debounce or just load on ticker change
    const timer = setTimeout(loadData, 500);
    return () => clearTimeout(timer);
  }, [ticker]);

  return (
    <div className="flex h-screen bg-gray-900 text-white overflow-hidden">
      {/* Sidebar */}
      <Sidebar onSelect={setTicker} />

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="flex items-center justify-between p-6 border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            AI 주가 분석
          </h1>
          <div className="flex-1 max-w-xl mx-8">
            <SearchBar onSearch={setTicker} />
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-400">Currently viewing: <span className="text-blue-400 font-bold">{getTickerDisplayName(ticker)}</span> <span className="text-gray-500 text-xs">({ticker})</span></div>
            <div className="w-8 h-8 rounded-full bg-gray-700"></div>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-7xl mx-auto space-y-6">

            {errorMsg && (
              <div className="bg-red-500/10 border border-red-500 text-red-200 px-4 py-3 rounded text-sm flex items-center">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                <span>API Error: {errorMsg} (Using Simulated Data)</span>
              </div>
            )}

            {/* Chart Section */}
            <section>
              {/* Stock Name Title */}
              <h2 className="text-4xl font-bold mb-6 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                {getTickerDisplayName(ticker)}
              </h2>
              <StockChart data={stockData} ticker={ticker} loading={loading} source={dataSrc} />
              <FinancialSummary data={financialData} isLoading={financialLoading} />
            </section>

            {/* Placeholder for additional analysis widgets */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

              {/* Recommendation Widget */}
              <RecommendationWidget data={stockData} />

              {/* News Widget */}
              <div className="lg:col-span-2">
                <NewsWidget ticker={ticker} />
              </div>

            </section>

            {/* YouTube Videos Section */}
            <section className="mt-6">
              <YouTubeWidget ticker={ticker} />
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
