import React, { useState, useEffect, useCallback } from 'react';
import { 
    LayoutDashboard, 
    Settings,
    RefreshCw,
    AlertCircle,
    CheckCircle2
} from 'lucide-react';
import StatCard from './components/StatCard';
import ActivityChart from './components/ActivityChart';
import StatusLineChart from './components/StatusLineChart';
import { INITIAL_STATS, INITIAL_CHART_DATA, STAT_CARDS_CONFIG, GOOGLE_SHEET_URL } from './constants';
import { OrderStats, ChartDataPoint, StatKey } from './types';

function App() {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{type: 'error' | 'success' | 'info', text: string} | null>(null);
  
  // State for Admin User profile with Persistence
  const [adminName, setAdminName] = useState(() => {
    const saved = localStorage.getItem('gulfy_admin_name');
    return saved || "Admin User";
  });
  
  const [adminEmail, setAdminEmail] = useState(() => {
    const saved = localStorage.getItem('gulfy_admin_email');
    return saved || "manager@gulfy.com";
  });

  // State for Google Sheet URL
  const [sheetUrl, setSheetUrl] = useState(() => {
    if (GOOGLE_SHEET_URL && GOOGLE_SHEET_URL.trim() !== "") {
        return GOOGLE_SHEET_URL;
    }
    return localStorage.getItem('gulfy_sheet_url') || "";
  });

  const [stats, setStats] = useState<OrderStats>(INITIAL_STATS);
  const [chartData, setChartData] = useState<ChartDataPoint[]>(INITIAL_CHART_DATA);
  
  const [activeChartKeys, setActiveChartKeys] = useState<StatKey[]>(
    STAT_CARDS_CONFIG.map(config => config.key)
  );

  // Persistence Effects
  useEffect(() => { localStorage.setItem('gulfy_admin_name', adminName); }, [adminName]);
  useEffect(() => { localStorage.setItem('gulfy_admin_email', adminEmail); }, [adminEmail]);
  
  // Only save sheet URL to local storage if it's NOT the hardcoded one
  useEffect(() => { 
      if (!GOOGLE_SHEET_URL) {
        localStorage.setItem('gulfy_sheet_url', sheetUrl); 
      }
  }, [sheetUrl]);
  
  // Save stats to local storage as backup
  useEffect(() => { localStorage.setItem('gulfy_stats', JSON.stringify(stats)); }, [stats]);
  useEffect(() => { localStorage.setItem('gulfy_chart_data', JSON.stringify(chartData)); }, [chartData]);

  // Helper to safely parse numbers from CSV
  const cleanNumber = (val: string | undefined): number => {
    if (!val) return 0;
    const cleaned = val.toString().replace(/["',]/g, '').trim();
    return Number(cleaned) || 0;
  };

  // Robust CSV Line Parser
  const parseCSVRow = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
         inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
         result.push(current.trim());
         current = '';
      } else {
         current += char;
      }
    }
    result.push(current.trim());
    return result.map(val => val.replace(/^"|"$/g, '').trim());
  };

  const parseAndSetData = useCallback((csvText: string) => {
    try {
      if (csvText.trim().startsWith("<!DOCTYPE") || csvText.trim().startsWith("<html")) {
          throw new Error("Invalid URL: Link returned HTML. Make sure to use the 'Publish to Web' CSV link.");
      }

      const lines = csvText.split(/\r?\n/).filter(line => line.trim() !== '');
      const rows = lines.map(parseCSVRow);

      const allKeys: StatKey[] = [
        'totalOrders', 'confirmationPending', 'confirmed', 'dispatched', 
        'deliveryInProgress', 'returned', 'cancelledByCS', 'delivered', 
        'duplicate', 'invalidNumber', 'noAnswer'
      ];

      // --- 1. DETECT CHART DATA (Daily Breakdown) ---
      let chartHeaderRowIndex = -1;
      const colMap: Record<string, number> = {};

      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const normalized = row.map(c => c.toLowerCase().replace(/[\s_\-]/g, ''));
        
        // Check for 'day'/'date'
        const dayIdx = normalized.findIndex(c => c === 'day' || c === 'date');
        // Check for metric presence
        const hasMetric = allKeys.some(key => normalized.includes(key.toLowerCase()));

        if (dayIdx !== -1 && hasMetric) {
            chartHeaderRowIndex = i;
            colMap['day'] = dayIdx;
            allKeys.forEach(key => {
                const idx = normalized.findIndex(c => c === key.toLowerCase());
                if (idx !== -1) colMap[key] = idx;
            });
            break;
        }
      }

      // Fallback: Implicit layout check
      let useImplicitMapping = false;
      if (chartHeaderRowIndex === -1) {
          const dayNames = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
          for (let i = 0; i < rows.length; i++) {
              const firstVal = rows[i][0]?.toLowerCase().replace(/["']/g, '').trim();
              if (firstVal && dayNames.some(d => firstVal.startsWith(d))) {
                  chartHeaderRowIndex = i - 1; 
                  useImplicitMapping = true;
                  break;
              }
          }
      }

      // --- 2. EXTRACT CHART DATA ---
      const newChartData: ChartDataPoint[] = [];
      if (chartHeaderRowIndex !== -1 || useImplicitMapping) {
          const startRow = chartHeaderRowIndex + 1;
          
          for (let i = 0; i < 30; i++) { 
              const rowIndex = startRow + i;
              if (rowIndex >= rows.length) break;
              
              const row = rows[rowIndex];
              const dayIdx = useImplicitMapping ? 0 : (colMap['day'] ?? 0);
              const dayName = row[dayIdx];

              if (!dayName) continue; 

              const point: any = { day: dayName };

              allKeys.forEach((key, kIndex) => {
                  let valIdx = -1;
                  if (useImplicitMapping) {
                      valIdx = kIndex + 1; 
                  } else {
                      valIdx = colMap[key] ?? -1;
                  }

                  if (valIdx !== -1 && valIdx < row.length) {
                      point[key] = cleanNumber(row[valIdx]);
                  } else {
                      point[key] = 0;
                  }
              });
              newChartData.push(point as ChartDataPoint);
          }
      }

      // --- 3. EXTRACT STATS (Summary Cards) ---
      let newStats: OrderStats = { ...INITIAL_STATS };
      let statsRow: string[] | null = null;

      // Find row starting with "Stats"
      const statsLabelIndex = rows.findIndex(r => r[0]?.toLowerCase().trim() === 'stats');
      
      if (statsLabelIndex !== -1) {
          statsRow = rows[statsLabelIndex];
      } else if (rows.length > 1 && rows[1].length >= 5 && chartHeaderRowIndex !== 1) {
          statsRow = rows[1];
      }

      if (statsRow) {
          const firstCellIsNumber = !isNaN(Number(statsRow[0].replace(/,/g, '')));
          const offset = firstCellIsNumber ? 0 : 1;
          
          newStats = {
            totalOrders: cleanNumber(statsRow[0 + offset]),
            confirmationPending: cleanNumber(statsRow[1 + offset]),
            confirmed: cleanNumber(statsRow[2 + offset]),
            dispatched: cleanNumber(statsRow[3 + offset]),
            deliveryInProgress: cleanNumber(statsRow[4 + offset]),
            returned: cleanNumber(statsRow[5 + offset]),
            cancelledByCS: cleanNumber(statsRow[6 + offset]),
            delivered: cleanNumber(statsRow[7 + offset]),
            duplicate: cleanNumber(statsRow[8 + offset]),
            invalidNumber: cleanNumber(statsRow[9 + offset]),
            noAnswer: cleanNumber(statsRow[10 + offset]),
          };
      }

      if (newChartData.length > 0) {
          setStats(newStats);
          setChartData(newChartData);
          setStatusMsg({ type: 'success', text: 'Live data synced successfully' });
          setIsEditing(false);
          setTimeout(() => setStatusMsg(null), 5000);
      } else {
          throw new Error("Data format error. Could not find 'Day' or 'TotalOrders' columns.");
      }

    } catch (err: any) {
      console.error("CSV Parse Error:", err);
      setStatusMsg({ type: 'error', text: err.message || "Failed to process data." });
    }
  }, []);

  const fetchData = useCallback(async () => {
    if (!sheetUrl) return;
    setIsLoading(true);
    setStatusMsg({ type: 'info', text: 'Syncing latest data...' });
    
    try {
        // CACHE BUSTING: Add timestamp to URL to force fresh fetch
        const cacheBuster = `t=${Date.now()}`;
        const urlWithCacheBuster = sheetUrl.includes('?') 
            ? `${sheetUrl}&${cacheBuster}` 
            : `${sheetUrl}?${cacheBuster}`;
        
        const response = await fetch(urlWithCacheBuster, {
            cache: 'no-store', 
            headers: { 'Cache-Control': 'no-cache' }
        });
        
        if (!response.ok) throw new Error(`Server Error: ${response.status}`);
        const text = await response.text();
        parseAndSetData(text);
    } catch (err: any) {
        setStatusMsg({ type: 'error', text: "Connection failed. Please check internet or URL." });
    } finally {
        setIsLoading(false);
    }
  }, [sheetUrl, parseAndSetData]);

  // Initial Fetch
  useEffect(() => {
      if (sheetUrl) {
          fetchData();
      }
  }, [sheetUrl, fetchData]);

  const toggleChartKey = (key: StatKey) => {
    setActiveChartKeys(prev => 
      prev.includes(key) 
        ? prev.filter(k => k !== key)
        : [...prev, key]
    );
  };

  return (
    <div className="min-h-screen bg-white text-gray-800 font-sans pb-12">
      {/* Status Bar */}
      {statusMsg && (
          <div className={`w-full px-4 py-3 text-center text-sm font-medium flex justify-center items-center gap-2 animate-in slide-in-from-top-2 ${
              statusMsg.type === 'error' ? 'bg-red-100 text-red-800' : 
              statusMsg.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-blue-50 text-blue-800'
          }`}>
              {statusMsg.type === 'error' && <AlertCircle className="w-4 h-4" />}
              {statusMsg.type === 'success' && <CheckCircle2 className="w-4 h-4" />}
              {statusMsg.type === 'info' && <RefreshCw className="w-4 h-4 animate-spin" />}
              {statusMsg.text}
          </div>
      )}

      {/* Top Navigation Bar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo Section */}
            <div className="flex items-center gap-3">
              <div className="bg-[#051650] text-white p-2 rounded-lg">
                <LayoutDashboard className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-[#051650] leading-none">GULFY</h1>
                <p className="text-xs text-gray-500 font-medium tracking-wide">DROPSHIPPING</p>
              </div>
            </div>

            {/* Desktop Navigation / Actions */}
            <div className="flex items-center gap-4">
                <div className="flex flex-col items-end mr-2 md:mr-0">
                    {isEditing ? (
                        <div className="flex flex-col items-end gap-1">
                            <input 
                                type="text"
                                value={adminName}
                                onChange={(e) => setAdminName(e.target.value)}
                                className="text-sm font-semibold text-gray-900 text-right bg-gray-50 border border-gray-300 rounded px-2 py-0.5 focus:outline-none focus:ring-1 focus:ring-[#051650] w-32"
                                placeholder="Admin Name"
                            />
                            <input 
                                type="text"
                                value={adminEmail}
                                onChange={(e) => setAdminEmail(e.target.value)}
                                className="text-xs text-gray-500 text-right bg-gray-50 border border-gray-300 rounded px-2 py-0.5 focus:outline-none focus:ring-1 focus:ring-[#051650] w-48"
                                placeholder="Email Address"
                            />
                        </div>
                    ) : (
                        <>
                            <span className="text-sm font-semibold text-gray-900">{adminName}</span>
                            <span className="text-xs text-gray-500">{adminEmail}</span>
                        </>
                    )}
                </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
                <h2 className="text-3xl font-bold text-[#051650] mb-2">Order Analytics Dashboard</h2>
                <p className="text-gray-500 text-lg">Real-time performance overview for your orders.</p>
            </div>
            
            {/* CMS Settings Panel (Only visible in editing mode) */}
            {isEditing && (
                <div className="w-full md:w-auto bg-gray-50 border border-gray-200 p-4 rounded-xl shadow-sm animate-in fade-in slide-in-from-top-2">
                    <div className="flex items-center gap-2 mb-2 text-[#051650] font-semibold">
                        <Settings className="w-4 h-4" />
                        <span>Data Source Configuration</span>
                    </div>
                    <div className="flex flex-col gap-2">
                        <label className="text-xs text-gray-500">Google Sheet Published CSV URL</label>
                        <div className="flex gap-2">
                            <input 
                                type="text" 
                                value={sheetUrl}
                                onChange={(e) => setSheetUrl(e.target.value)}
                                placeholder="https://docs.google.com/spreadsheets/d/.../pub?output=csv"
                                className="w-full md:w-80 text-sm border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-[#051650] outline-none"
                                disabled={!!GOOGLE_SHEET_URL} 
                            />
                            <button 
                                onClick={fetchData}
                                disabled={isLoading}
                                className="bg-[#051650] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-opacity-90 disabled:opacity-50 flex items-center gap-2 whitespace-nowrap"
                            >
                                {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Sync Data'}
                            </button>
                        </div>
                        {GOOGLE_SHEET_URL && (
                             <p className="text-[10px] text-green-600 font-medium">
                                ✓ Using hardcoded Sheet URL from source code.
                             </p>
                        )}
                        <p className="text-[10px] text-gray-400 mt-1">
                            Note: Publish your Google Sheet as CSV (File {'>'} Share {'>'} Publish to Web).
                        </p>
                    </div>
                </div>
            )}
          </div>
        </div>

        {/* Status Line Chart */}
        <StatusLineChart 
          data={chartData} 
          configs={STAT_CARDS_CONFIG} 
          activeKeys={activeChartKeys}
        />

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-6">
          {STAT_CARDS_CONFIG.map((config) => (
            <StatCard
              key={config.key}
              config={config}
              value={stats[config.key]}
              isActive={activeChartKeys.includes(config.key)}
              onClick={() => toggleChartKey(config.key)}
            />
          ))}
        </div>

        {/* Activity Bar Chart */}
        <ActivityChart 
            data={chartData} 
        />

      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 border-t border-gray-100 mt-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#051650]"></div>
                <p className="text-gray-500 text-sm font-medium">
                    Powered by{' '}
                    <span 
                        onClick={() => setIsEditing(!isEditing)}
                        className="text-[#051650] font-bold cursor-text select-none hover:underline decoration-dotted underline-offset-4"
                        title="Configure Dashboard"
                    >
                        GULFY Dropshipping
                    </span>
                </p>
            </div>
        </div>
      </footer>
    </div>
  );
}

export default App;