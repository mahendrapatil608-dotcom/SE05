import { useState } from 'react';
import { User, Mail, DollarSign, Save, Target, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTransactions } from '../context/TransactionContext';
import { formatCurrency } from '../utils/helpers';
import api from '../utils/api';
import toast from 'react-hot-toast';
import Spinner from '../components/Spinner';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { budget, updateBudget, fetchBudget } = useTransactions();

  const [profileForm, setProfileForm] = useState({ name: user?.name || '', currency: user?.currency || 'INR' });
  const [budgetForm, setBudgetForm] = useState({ amount: budget?.monthly?.toString() || '0' });
  const [profileLoading, setProfileLoading] = useState(false);
  const [budgetLoading, setBudgetLoading] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim()) { toast.error('Name is required'); return; }
    setProfileLoading(true);
    try {
      const res = await api.put('/auth/update', profileForm);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleBudgetSave = async (e) => {
    e.preventDefault();
    const amount = parseFloat(budgetForm.amount);
    if (isNaN(amount) || amount < 0) { toast.error('Enter a valid budget amount'); return; }
    setBudgetLoading(true);
    try {
      await updateBudget(amount);
      await api.put('/auth/update', { monthlyBudget: amount });
      updateUser({ ...user, monthlyBudget: amount });
      await fetchBudget();
    } catch (err) {
      toast.error('Budget update failed');
    } finally {
      setBudgetLoading(false);
    }
  };

  const avatarLetter = user?.name?.[0]?.toUpperCase() || 'U';

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-display font-bold text-2xl md:text-3xl text-white">Profile</h1>
        <p className="text-zinc-400 text-sm mt-1">Manage your account and preferences</p>
      </div>

      {/* Avatar + meta */}
      <div className="card p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center shrink-0">
          <span className="font-display font-bold text-2xl text-black">{avatarLetter}</span>
        </div>
        <div>
          <h2 className="font-display font-bold text-xl text-white">{user?.name}</h2>
          <p className="text-zinc-500 text-sm">{user?.email}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="inline-flex items-center gap-1 text-xs bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-0.5 rounded-full">
              <Shield size={10} /> Active Account
            </span>
            <span className="text-xs text-zinc-600">•</span>
            <span className="text-xs text-zinc-500">Currency: {user?.currency || 'INR'}</span>
          </div>
        </div>
      </div>

      {/* Profile form */}
      <div className="card p-6">
        <h2 className="font-display font-bold text-white mb-5 flex items-center gap-2">
          <User size={18} className="text-green-400" /> Personal Information
        </h2>
        <form onSubmit={handleProfileSave} className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <div className="relative">
              <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={profileForm.name}
                onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))}
                className="input pl-10"
                placeholder="Your full name"
              />
            </div>
          </div>

          <div>
            <label className="label">Email</label>
            <div className="relative">
              <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="email"
                value={user?.email}
                disabled
                className="input pl-10 opacity-50 cursor-not-allowed"
              />
            </div>
            <p className="text-zinc-600 text-xs mt-1">Email cannot be changed</p>
          </div>

          <div>
            <label className="label">Currency</label>
            <div className="relative">
              <DollarSign size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
              <select
                value={profileForm.currency}
                onChange={e => setProfileForm(f => ({ ...f, currency: e.target.value }))}
                className="input pl-10"
              >
                <option value="INR">🇮🇳 INR — Indian Rupee</option>
                <option value="USD">🇺🇸 USD — US Dollar</option>
                <option value="EUR">🇪🇺 EUR — Euro</option>
                <option value="GBP">🇬🇧 GBP — British Pound</option>
                <option value="JPY">🇯🇵 JPY — Japanese Yen</option>
                <option value="AUD">🇦🇺 AUD — Australian Dollar</option>
              </select>
            </div>
          </div>

          <button type="submit" disabled={profileLoading} className="btn-primary">
            {profileLoading ? <Spinner size={16} color="#000" /> : <Save size={16} />}
            {profileLoading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Budget settings */}
      <div className="card p-6">
        <h2 className="font-display font-bold text-white mb-2 flex items-center gap-2">
          <Target size={18} className="text-green-400" /> Monthly Budget
        </h2>
        <p className="text-zinc-500 text-sm mb-5">
          Set your monthly spending limit to get warnings when you're approaching or exceeding it.
        </p>

        {budget && budget.monthly > 0 && (
          <div className="mb-5 p-4 rounded-xl bg-zinc-800/50 border border-zinc-800">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-zinc-400">Current budget</span>
              <span className="text-white font-semibold">{formatCurrency(budget.monthly, user?.currency)}</span>
            </div>
            <div className="flex justify-between text-sm mb-3">
              <span className="text-zinc-400">Spent this month</span>
              <span className={budget.isExceeded ? 'text-rose-400' : 'text-zinc-300'}>
                {formatCurrency(budget.spent, user?.currency)}
              </span>
            </div>
            <div className="h-1.5 bg-zinc-700 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  budget.isExceeded ? 'bg-rose-500' : budget.percentage > 80 ? 'bg-amber-500' : 'bg-green-500'
                }`}
                style={{ width: `${Math.min(budget.percentage, 100)}%` }}
              />
            </div>
            <p className={`text-xs mt-1.5 ${budget.isExceeded ? 'text-rose-400' : 'text-zinc-500'}`}>
              {budget.isExceeded
                ? `⚠ Exceeded by ${formatCurrency(budget.spent - budget.monthly, user?.currency)}`
                : `${budget.percentage}% used · ${formatCurrency(budget.remaining, user?.currency)} remaining`}
            </p>
          </div>
        )}

        <form onSubmit={handleBudgetSave} className="space-y-4">
          <div>
            <label className="label">Monthly Budget Amount</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 font-mono text-sm">₹</span>
              <input
                type="number"
                min="0"
                step="100"
                value={budgetForm.amount}
                onChange={e => setBudgetForm({ amount: e.target.value })}
                className="input pl-8 font-mono"
                placeholder="e.g. 50000"
              />
            </div>
            <p className="text-zinc-600 text-xs mt-1">Set to 0 to disable budget tracking</p>
          </div>

          <button type="submit" disabled={budgetLoading} className="btn-primary">
            {budgetLoading ? <Spinner size={16} color="#000" /> : <Target size={16} />}
            {budgetLoading ? 'Saving...' : 'Update Budget'}
          </button>
        </form>
      </div>

      {/* Account info */}
      <div className="card p-6">
        <h2 className="font-display font-bold text-white mb-4 flex items-center gap-2">
          <Shield size={18} className="text-green-400" /> Account Info
        </h2>
        <div className="space-y-3">
          {[
            { label: 'Account Type', value: 'Free' },
            { label: 'Data Storage', value: 'MongoDB Atlas' },
            { label: 'Authentication', value: 'JWT Secured' },
            { label: 'App Version', value: 'v1.0.0' }
          ].map(item => (
            <div key={item.label} className="flex justify-between py-2 border-b border-zinc-800 last:border-0 text-sm">
              <span className="text-zinc-500">{item.label}</span>
              <span className="text-zinc-300 font-medium">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
