import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TrendingUp, Eye, EyeOff, Mail, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import Spinner from '../components/Spinner';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { toast.error('Please fill in all fields'); return; }
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex">
      {/* Left: Branding */}
      <div className="hidden lg:flex flex-col justify-between w-[480px] shrink-0 bg-zinc-900 border-r border-zinc-800 p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 via-transparent to-transparent pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-green-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 rounded-xl bg-green-500 flex items-center justify-center">
            <TrendingUp size={20} className="text-black" />
          </div>
          <span className="font-display font-bold text-2xl text-white">FinFlow</span>
        </div>

        <div className="space-y-6 relative z-10">
          <div>
            <h1 className="font-display font-bold text-4xl text-white leading-tight">
              Your money,<br />
              <span className="text-gradient">fully in control.</span>
            </h1>
            <p className="text-zinc-400 mt-4 leading-relaxed">
              Track income and expenses, set budgets, and get smart insights to improve your financial health.
            </p>
          </div>

          <div className="space-y-3">
            {[
              { icon: '📊', text: 'Visual charts and spending trends' },
              { icon: '💡', text: 'AI-like smart financial insights' },
              { icon: '🎯', text: 'Monthly budget tracking and alerts' }
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 text-zinc-300 text-sm">
                <span className="text-base">{item.icon}</span>
                {item.text}
              </div>
            ))}
          </div>
        </div>

        <p className="text-zinc-600 text-sm relative z-10">© 2025 FinFlow. Personal Finance Tracker.</p>
      </div>

      {/* Right: Form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md animate-slide-up">
          <div className="mb-8">
            <div className="lg:hidden flex items-center gap-2 mb-8">
              <div className="w-8 h-8 rounded-lg bg-green-500 flex items-center justify-center">
                <TrendingUp size={16} className="text-black" />
              </div>
              <span className="font-display font-bold text-xl text-white">FinFlow</span>
            </div>
            <h2 className="font-display font-bold text-3xl text-white">Welcome back</h2>
            <p className="text-zinc-400 mt-1">Sign in to your account to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  className="input pl-10"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  className="input pl-10 pr-10"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 mt-2">
              {loading ? <Spinner size={18} color="#000" /> : null}
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-zinc-500 text-sm mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-green-400 hover:text-green-300 font-semibold transition-colors">
              Create one
            </Link>
          </p>

          {/* Demo hint */}
          <div className="mt-6 p-4 rounded-xl bg-zinc-900 border border-zinc-800">
            <p className="text-xs text-zinc-500 text-center">
              <span className="text-zinc-400 font-medium">Demo:</span> Create a free account to explore all features
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
