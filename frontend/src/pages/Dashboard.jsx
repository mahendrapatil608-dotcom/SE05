import { useEffect, useState } from 'react';
import { Plus, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTransactions } from '../context/TransactionContext';
import { formatCurrency } from '../utils/helpers';
import { generateInsights } from '../utils/insights';
import StatCard from '../components/StatCard';
import BudgetBar from '../components/BudgetBar';
import InsightsPanel from '../components/InsightsPanel';
import TransactionItem from '../components/TransactionItem';
import TransactionModal from '../components/TransactionModal';

export default function Dashboard() {
  const { user } = useAuth();
  const {
    transactions, summary, budget, loading,
    fetchTransactions, fetchSummary, fetchBudget,
    deleteTransaction
  } = useTransactions();
  const [modalOpen, setModalOpen] = useState(false);
  const [editData, setEditData] = useState(null);

  useEffect(() => {
    fetchTransactions({ limit: 10 });
    fetchSummary();
    fetchBudget();
  }, []);

  const refreshAll = () => {
    fetchTransactions({ limit: 10 });
    fetchSummary();
    fetchBudget();
  };

  const handleEdit = (t) => { setEditData(t); setModalOpen(true); };
  const handleDelete = async (id) => {
    if (!confirm('Delete this transaction?')) return;
    await deleteTransaction(id);
    fetchSummary();
    fetchBudget();
  };

  const totalIncome = summary?.allTime?.income || 0;
  const totalExpense = summary?.allTime?.expense || 0;
  const balance = totalIncome - totalExpense;
  const thisMonthIncome = summary?.thisMonth?.income || 0;
  const thisMonthExpense = summary?.thisMonth?.expense || 0;
  const insights = generateInsights(summary, budget);
  const currency = user?.currency || 'INR';

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-white">
            {greeting()}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-zinc-400 text-sm mt-1">Here's your financial overview</p>
        </div>
        <button
          onClick={() => { setEditData(null); setModalOpen(true); }}
          className="btn-primary shrink-0"
        >
          <Plus size={18} />
          <span className="hidden sm:inline">Add Transaction</span>
          <span className="sm:hidden">Add</span>
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Balance"
          value={formatCurrency(balance, currency)}
          icon="💰"
          color={balance >= 0 ? 'green' : 'rose'}
          trendLabel="All time"
          trend="neutral"
          loading={loading && !summary}
        />
        <StatCard
          title="Total Income"
          value={formatCurrency(totalIncome, currency)}
          icon="↑"
          color="green"
          trendLabel={`This month: ${formatCurrency(thisMonthIncome, currency)}`}
          trend="up"
          loading={loading && !summary}
        />
        <StatCard
          title="Total Expense"
          value={formatCurrency(totalExpense, currency)}
          icon="↓"
          color="rose"
          trendLabel={`This month: ${formatCurrency(thisMonthExpense, currency)}`}
          trend="down"
          loading={loading && !summary}
        />
        <StatCard
          title="This Month Savings"
          value={formatCurrency(Math.max(0, thisMonthIncome - thisMonthExpense), currency)}
          icon="🎯"
          color="blue"
          trendLabel={thisMonthIncome > 0 ? `${Math.round(((thisMonthIncome - thisMonthExpense) / thisMonthIncome) * 100)}% savings rate` : 'No income yet'}
          trend="neutral"
          loading={loading && !summary}
        />
      </div>

      {/* Budget Bar */}
      {budget && budget.monthly > 0 && (
        <BudgetBar budget={budget} currency={currency} />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-white">Recent Transactions</h2>
            <Link to="/transactions" className="text-green-400 hover:text-green-300 text-sm font-medium flex items-center gap-1 transition-colors">
              View all <ArrowUpRight size={14} />
            </Link>
          </div>

          {loading && !transactions.length ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="skeleton h-16 w-full rounded-xl" />
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <div className="card p-12 text-center">
              <div className="text-5xl mb-4">📭</div>
              <h3 className="font-semibold text-white text-lg mb-1">No transactions yet</h3>
              <p className="text-zinc-500 text-sm mb-5">Add your first income or expense to get started</p>
              <button onClick={() => setModalOpen(true)} className="btn-primary mx-auto">
                <Plus size={16} /> Add Transaction
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {transactions.map(t => (
                <TransactionItem
                  key={t._id}
                  transaction={t}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  currency={currency}
                />
              ))}
            </div>
          )}
        </div>

        {/* Insights */}
        <div className="space-y-4">
          <InsightsPanel insights={insights} />

          {/* Quick stats */}
          {summary?.categoryBreakdown?.length > 0 && (
            <div className="card p-5">
              <h3 className="font-display font-bold text-white text-sm mb-4">Top Spending Categories</h3>
              <div className="space-y-3">
                {summary.categoryBreakdown.slice(0, 4).map(cat => {
                  const pct = thisMonthExpense > 0 ? Math.round((cat.total / thisMonthExpense) * 100) : 0;
                  return (
                    <div key={cat._id}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-zinc-300 font-medium">{cat._id}</span>
                        <span className="text-zinc-500">{formatCurrency(cat.total, currency)}</span>
                      </div>
                      <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-green-500 rounded-full transition-all duration-700"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Transaction Modal */}
      <TransactionModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditData(null); }}
        editData={editData}
        onSuccess={refreshAll}
      />
    </div>
  );
}
