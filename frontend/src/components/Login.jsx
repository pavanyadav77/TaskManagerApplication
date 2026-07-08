import { useState } from 'react';
import api from '../api/axios';

function Login({ onLoginSuccess, onNavigate }) {
  // 1. Local State Matrix: Think of these as instance variables that track user input in real-time
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // 2. Form Submission Handler
  const handleSubmit = async (e) => {
    e.preventDefault(); // Stops the browser from executing a legacy page reload
    setError('');
    setIsLoading(true);

    try {
      // Sends a POST request to your Spring Boot backend (/api/auth/login)
      const response = await api.post('/auth/login', {
        username: username,
        password: password,
      });

      // Extract the JWT token string returned by your authentication architecture
      // Note: Adjust 'response.data.token' if your backend token property has a different key name
      const token = response.data.token;

      // Pass the details back up to App.jsx to unlock the dashboard view
      onLoginSuccess(token, username);
    } catch (err) {
      console.error('Login compilation failure:', err);
      setError(err.response?.data?.message || 'Invalid username or password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-6 bg-slate-950">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl transition-all duration-300 hover:border-slate-700/50">

        {/* Header Block */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Welcome Back</h2>
          <p className="text-sm text-slate-400 mt-2">Sign in to manage your pipeline objectives</p>
        </div>

        {/* Error Notification Alert */}
        {error && (
          <div className="mb-6 p-4 rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-400 text-sm font-medium animate-pulse">
            ✕ {error}
          </div>
        )}

        {/* Form Element */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Username Input Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Username
            </label>
            <input
              type="text"
              required
              value={username}
              // The onChange listener captures browser keystrokes and immediately synchronizes our React state
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 transition-all text-sm"
            />
          </div>

          {/* Password Input Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10 transition-all text-sm"
            />
          </div>

          {/* Submission Trigger Action Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-xl font-semibold text-sm bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 hover:from-teal-400 hover:to-emerald-400 shadow-xl shadow-teal-500/10 transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none cursor-pointer mt-2"
          >
            {isLoading ? 'Verifying Context...' : 'Sign In'}
          </button>
        </form>

        {/* Navigation Link to Registration Screen Toggle */}
        <div className="mt-8 text-center border-t border-slate-800/60 pt-6">
          <p className="text-sm text-slate-400">
            Don't have an account?{' '}
            <button
              onClick={onNavigate}
              className="text-teal-400 font-medium hover:text-teal-300 hover:underline cursor-pointer transition-all focus:outline-none"
            >
              Create one now
            </button>
          </p>
        </div>

      </div>
    </div>
  );
}

export default Login;