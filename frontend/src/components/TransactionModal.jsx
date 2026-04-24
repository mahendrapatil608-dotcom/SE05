import { useState, useEffect } from 'react';
import { X, Plus, Pencil } from 'lucide-react';
import { CATEGORIES, getCategoryIcon } from '../utils/helpers';
import { useTransactions } from '../context/TransactionContext';
import Spinner from './Spinner';

const defaultForm = {
  type: 'expense',
  amount: '',
  category: 'Food',
  description: '',
  date: new Date().toISOString().split('T')[0]
};

export default function TransactionModal({ isOpen, onClose, editData = null, onSuccess }) {
  const { addTransaction, updateTransaction } = useTransactions();
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      if (editData) {
        setForm({
          type: editData.type,
          amount: editData.amount.toString(),
          category: editData.category,
          description: editData.description || '',
          date: new Date(editData.date).toISOString().split('T')[0]
        });
      } else {
        setForm(defaultForm);
      }
      setErrors({});
    }
  }, [isOpen, editData]);

  const validate = () => {
    const errs = {};
    if (!form.amount || isNaN(form.amount) || parseFloat(form.amount) <= 0) {
      errs.amount = 'Enter a valid amount';
    }
    if (!form.date) errs.date = 'Date is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      if (editData) {
        await updateTransaction(editData._id, form);
      } else {
        await addTransaction(form);
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md shadow-2xl animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
          <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
            {editData ? <Pencil size={18} className="text-green-400" /> : <Plus size={18} className="text-green-400" />}
            {editData ? 'Edit Transaction' : 'Add Transaction'}
          </h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Type Toggle */}
          <div>
            <label className="label">Type</label>
            <div className="grid grid-cols-2 gap-2">
              {['income', 'expense'].map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, type: t, category: t === 'income' ? 'Salary' : 'Food' }))}
                  className={`py-2.5 rounded-xl font-semibold text-sm transition-all capitalize ${
                    form.type === t
                      ? t === 'income'
                        ? 'bg-green-500/20 text-green-400 border border-green-500/40'
                        : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                      : 'bg-zinc-800 text-zinc-400 border border-zinc-700 hover:border-zinc-600'
                  }`}
                >
                  {t === 'income' ? '↑ Income' : '↓ Expense'}
                </button>
              ))}
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="label">Amount (₹)</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={form.amount}
              onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
              className={`input font-mono text-lg ${errors.amount ? 'border-rose-500' : ''}`}
            />
            {errors.amount && <p className="text-rose-400 text-xs mt-1">{errors.amount}</p>}
          </div>

          {/* Category */}
          <div>
            <label className="label">Category</label>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.filter(c =>
                form.type === 'income'
                  ? ['Salary', 'Investment', 'Other'].includes(c)
                  : !['Salary'].includes(c)
              ).map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, category: cat }))}
                  className={`py-2 px-2 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-all ${
                    form.category === cat
                      ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                      : 'bg-zinc-800 text-zinc-400 border border-zinc-700 hover:border-zinc-600'
                  }`}
                >
                  <span>{getCategoryIcon(cat)}</span>
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="label">Description <span className="text-zinc-600">(optional)</span></label>
            <input
              type="text"
              placeholder="What was this for?"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="input"
              maxLength={200}
            />
          </div>

          {/* Date */}
          <div>
            <label className="label">Date</label>
            <input
              type="date"
              value={form.date}
              max={new Date().toISOString().split('T')[0]}
              onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
              className={`input ${errors.date ? 'border-rose-500' : ''}`}
            />
            {errors.date && <p className="text-rose-400 text-xs mt-1">{errors.date}</p>}
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
              {loading ? <Spinner size={16} color="#000" /> : null}
              {editData ? 'Update' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
