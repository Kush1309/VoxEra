import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import Dashboard from './components/Dashboard';
import Settings from './components/Settings';
import Home from './components/Home';

function AppContent() {
  const { theme } = useTheme();
  const location = useLocation();

  // Determine active route
  const isActive = (path) => location.pathname === path;

  return (
    <div className={`min-h-screen p-8 flex flex-col items-center transition-colors duration-300 ${theme === 'light'
      ? 'bg-gradient-to-br from-slate-50 to-slate-100 text-slate-900'
      : 'text-slate-100'
      }`}>
      <header className="w-full max-w-6xl mb-8 flex justify-between items-center">
        {/* Click Logo to go Home */}
        <Link to="/" className="flex items-center gap-3 cursor-pointer group">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /><line x1="8" y1="23" x2="16" y2="23" /></svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-300">
              VoxEra
            </h1>
            <p className="text-xs text-slate-400 font-medium tracking-wide uppercase">Voice Detection for the New Era</p>
          </div>
        </Link>
        <div className="flex gap-4">
          <Link
            to="/detector"
            className={`px-4 py-2 rounded-lg transition text-sm font-medium border backdrop-blur-sm ${isActive('/detector') ? 'bg-vox-accent/10 border-vox-accent text-vox-accent shadow-[0_0_15px_rgba(56,189,248,0.3)]' : 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-300'}`}
          >
            Detector
          </Link>
          <Link
            to="/analytics"
            className={`px-4 py-2 rounded-lg transition text-sm font-medium border backdrop-blur-sm ${isActive('/analytics') ? 'bg-vox-accent/10 border-vox-accent text-vox-accent shadow-[0_0_15px_rgba(56,189,248,0.3)]' : 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-300'}`}
          >
            Dashboard
          </Link>
          <Link
            to="/settings"
            className={`px-4 py-2 rounded-lg transition text-sm font-medium border backdrop-blur-sm ${isActive('/settings') ? 'bg-vox-accent/10 border-vox-accent text-vox-accent shadow-[0_0_15px_rgba(56,189,248,0.3)]' : 'bg-white/5 hover:bg-white/10 border-white/5 text-slate-300'}`}
          >
            Settings
          </Link>
        </div>
      </header>

      <main className="w-full max-w-6xl">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/detector" element={<Dashboard view="detector" />} />
          <Route path="/analytics" element={<Dashboard view="analytics" />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>

      <footer className="mt-12 text-slate-500 text-sm">
        VoxEra v1.0 • Voice Detection for the New Era • 2026
      </footer>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <Router>
        <AppContent />
      </Router>
    </ThemeProvider>
  );
}

export default App;
