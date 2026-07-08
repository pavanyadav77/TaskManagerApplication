import { useState, useEffect } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentView, setCurrentView] = useState('login'); // Switchable between: login, register, dashboard

  useEffect(() => {
    // Keeps users logged in if they refresh their browser tab
    const token = localStorage.getItem('token');
    if (token) {
      setIsAuthenticated(true);
      setCurrentView('dashboard');
    }
  }, []);

  const handleLoginSuccess = (token, username) => {
    localStorage.setItem('token', token);
    localStorage.setItem('username', username);
    setIsAuthenticated(true);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    localStorage.clear();
    setIsAuthenticated(false);
    setCurrentView('login');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased">
      {/* Dynamic Global Navigation Bar */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-teal-500 flex items-center justify-center font-black text-slate-950 text-lg shadow-lg shadow-teal-500/20">
            ✓
          </div>
          <span className="text-xl font-bold tracking-tight text-white bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            TaskAI <span className="text-teal-400 font-medium text-sm border border-teal-500/30 px-1.5 py-0.5 rounded ml-1 bg-teal-500/10">v1.0</span>
          </span>
        </div>

        {isAuthenticated && (
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-400">
              Welcome, <strong className="text-teal-400 font-semibold">{localStorage.getItem('username')}</strong>
            </span>
            <button
              onClick={handleLogout}
              className="text-xs font-semibold px-3 py-1.5 rounded-md border border-slate-700 bg-slate-800/40 text-slate-300 hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/30 transition-all duration-200 cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        )}
      </header>

      {/* Screen Render Routing Window */}
      <main className="flex-1 flex flex-col">
        {currentView === 'login' && (
          <Login onLoginSuccess={handleLoginSuccess} onNavigate={() => setCurrentView('register')} />
        )}
        {currentView === 'register' && (
          <Register onRegisterSuccess={() => setCurrentView('login')} onNavigate={() => setCurrentView('login')} />
        )}
        {currentView === 'dashboard' && isAuthenticated && (
          <Dashboard />
        )}
      </main>
    </div>
  );
}

export default App;