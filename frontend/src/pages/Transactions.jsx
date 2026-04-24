import { useEffect, useState } from 'react';
import { Plus, Search, Filter, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTransactions } from '../context/TransactionContext';
import { CATEGORIES } from '../utils/helpers';
import TransactionItem from '../components/TransactionItem';
import TransactionModal from '../components/TransactionModal';
import Spinner from '../components/Spinner';

export default function Transactions() {
  const { user } = useAuth();
  const { transactions, loading, fetchTransactions, fetchSummary, deleteTransaction } = useTransactions();
  const [modalOpen, setModalOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ type: '', category: '' });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchTransactions({ limit: 100 });
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this transaction?')) return;
    await deleteTransaction(id);
    fetchSummary();
  };

  const handleEdit = (t) => { setEditData(t); setModalOpen(true); };

  const onSuccess = () => {
    fetchTransactions({ limit: 100 });
    fetchSummary();
  };

  const filtered = transactions.filter(t => {
    const matchSearch = !search ||
      t.description?.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase());
    const matchType = !filters.type || t.type === filters.type;
    const matchCat = !filters.category || t.category === filters.category;
    return matchSearch && matchType && matchCat;
  });

  const clearFilters = () => { setFilters({ type: '', category: '' }); setSearch(''); };
  const hasFilters = search || filters.type || filters.category;

  const totals = filtered.reduce((acc, t) => {
    acc[t.type] = (acc[t.type] || 0) + t.amount;
    return acc;
  }, {});

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-white">Transactions</h1>
          <p className="text-zinc-400 text-sm mt-1">
            {filtered.length} transaction{filtered.length !== 1 ? 's' : ''}
            {hasFilters ? ' (filtered)' : ''}
          </p>
        </div>
        <button onClick={() => { setEditData(null); setModalOpen(true); }} className="btn-primary shrink-0">
          <Plus size={18} />
          <span className="hidden sm:inline">Add Transaction</span>
          <span className="sm:hidden">Add</span>
        </button>
      </div>

      {/* Quick totals */}
      {filtered.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Income', value: totals.income || 0, color: 'text-green-400' },
            { label: 'Expense', value: totals.expense || 0, color: 'text-rose-400' },
            { label: 'Net', value: (totals.income || 0) - (totals.expense || 0), color: 'text-white' }
          ].map(item => (
            <div key={item.label} className="card p-4 text-center">
              <p className="text-zinc-500 text-xs mb-1">{item.label}</p>
              <p className={`font-display font-bold text-base ${item.color}`}>
                ₹{Math.abs(item.value).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Search & Filter */}
      <div className="card p-4 space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input pl-10"
            />
          </div>
          <button
            onClick={() => setShowFilters(v => !v)}
            className={`btn-secondary shrink-0 ${showFilters ? 'border-green-500 text-green-400' : ''}`}
          >
            <Filter size={16} />
            Filters
          </button>
          {hasFilters && (
            <button onClick={clearFilters} className="btn-danger shrink-0">
              <X size={16} />
            </button>
          )}
        </div>

        {showFilters && (
          <div className="grid grid-cols-2 gap-3 pt-1 animate-slide-up">
            <div>
              <label className="label text-xs">Type</label>
              <select
                value={filters.type}
                onChange={e => setFilters(f => ({ ...f, type: e.target.value }))}
                className="input text-sm"
              >
                <option value="">All types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
            <div>
              <label className="label text-xs">Category</label>
              <select
                value={filters.category}
                onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}
                className="input text-sm"
              >
                <option value="">All categories</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Transactions list */}
      {loading && !transactions.length ? (
        <div className="flex justify-center py-12">
          <Spinner size={36} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-14 text-center">
          <div className="text-5xl mb-4">{hasFilters ? '🔍' : '📭'}</div>
          <h3 className="font-semibold text-white text-lg mb-1">
            {hasFilters ? 'No results found' : 'No transactions yet'}
          </h3>
          <p className="text-zinc-500 text-sm mb-5">
            {hasFilters ? 'Try adjusting your filters' : 'Start by adding your first transaction'}
          </p>
          {!hasFilters && (
            <button onClick={() => setModalOpen(true)} className="btn-primary mx-auto">
              <Plus size={16} /> Add Transaction
            </button>
          )}
          {hasFilters && (
            <button onClick={clearFilters} className="btn-secondary mx-auto">
              <X size={16} /> Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(t => (
            <TransactionItem
              key={t._id}
              transaction={t}
              onEdit={handleEdit}
              onDelete={handleDelete}
              currency={user?.currency || 'INR'}
            />
          ))}
        </div>
      )}

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditData(null); }}
        editData={editData}
        onSuccess={onSuccess}
      />
    </div>
  );
}
