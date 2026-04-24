import { useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, BarElement, Title
} from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import { useTransactions } from '../context/TransactionContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatMonthYear, getCategoryColor } from '../utils/helpers';
import Spinner from '../components/Spinner';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const chartDefaults = {
  plugins: {
    legend: {
      labels: { color: '#a1a1aa', font: { family: 'Plus Jakarta Sans', size: 12 }, padding: 16 }
    },
    tooltip: {
      backgroundColor: '#18181b',
      borderColor: '#3f3f46',
      borderWidth: 1,
      titleColor: '#fafafa',
      bodyColor: '#a1a1aa',
      padding: 12,
      cornerRadius: 10,
      titleFont: { family: 'Syne', size: 13 },
      bodyFont: { family: 'Plus Jakarta Sans', size: 12 }
    }
  }
};

export default function Reports() {
  const { summary, loading, fetchSummary, fetchBudget, budget } = useTransactions();
  const { user } = useAuth();
  const currency = user?.currency || 'INR';

  useEffect(() => {
    fetchSummary();
    fetchBudget();
  }, []);

  if (loading && !summary) {
    return (
      <div className="flex justify-center items-center py-20">
        <Spinner size={40} />
      </div>
    );
  }

  // Pie chart: category breakdown (expenses this month)
  const catData = summary?.categoryBreakdown || [];
  const pieData = {
    labels: catData.map(c => c._id),
    datasets: [{
      data: catData.map(c => c.total),
      backgroundColor: catData.map(c => getCategoryColor(c._id) + 'cc'),
      borderColor: catData.map(c => getCategoryColor(c._id)),
      borderWidth: 2,
      hoverOffset: 6
    }]
  };

  // Bar chart: monthly trend (last 6 months)
  const trend = summary?.monthlyTrend || [];
  const months = [];
  const incomeByMonth = {};
  const expenseByMonth = {};

  trend.forEach(item => {
    const key = `${item._id.year}-${String(item._id.month).padStart(2, '0')}`;
    if (!months.includes(key)) months.push(key);
    if (item._id.type === 'income') incomeByMonth[key] = item.total;
    else expenseByMonth[key] = item.total;
  });

  months.sort();
  const monthLabels = months.map(m => {
    const [y, mo] = m.split('-');
    return formatMonthYear(parseInt(y), parseInt(mo));
  });

  const barData = {
    labels: monthLabels,
    datasets: [
      {
        label: 'Income',
        data: months.map(m => incomeByMonth[m] || 0),
        backgroundColor: 'rgba(34, 197, 94, 0.7)',
        borderColor: '#22c55e',
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false
      },
      {
        label: 'Expense',
        data: months.map(m => expenseByMonth[m] || 0),
        backgroundColor: 'rgba(244, 63, 94, 0.7)',
        borderColor: '#f43f5e',
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false
      }
    ]
  };

  const barOptions = {
    ...chartDefaults,
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        ticks: { color: '#71717a', font: { family: 'Plus Jakarta Sans', size: 11 } },
        grid: { color: 'rgba(63,63,70,0.4)' },
        border: { color: '#3f3f46' }
      },
      y: {
        ticks: {
          color: '#71717a',
          font: { family: 'JetBrains Mono', size: 11 },
          callback: v => '₹' + (v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v)
        },
        grid: { color: 'rgba(63,63,70,0.4)' },
        border: { color: '#3f3f46' }
      }
    },
    plugins: {
      ...chartDefaults.plugins,
      legend: {
        ...chartDefaults.plugins.legend,
        position: 'top'
      },
      tooltip: {
        ...chartDefaults.plugins.tooltip,
        callbacks: {
          label: ctx => ` ${formatCurrency(ctx.raw, currency)}`
        }
      }
    }
  };

  const pieOptions = {
    ...chartDefaults,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      ...chartDefaults.plugins,
      legend: { ...chartDefaults.plugins.legend, position: 'bottom' },
      tooltip: {
        ...chartDefaults.plugins.tooltip,
        callbacks: {
          label: ctx => ` ${ctx.label}: ${formatCurrency(ctx.raw, currency)}`
        }
      }
    }
  };

  const thisMonth = summary?.thisMonth || {};
  const lastMonth = summary?.lastMonth || {};
  const allTime = summary?.allTime || {};

  const StatRow = ({ label, value, subvalue, color }) => (
    <div className="flex items-center justify-between py-3 border-b border-zinc-800 last:border-0">
      <span className="text-zinc-400 text-sm">{label}</span>
      <div className="text-right">
        <span className={`font-mono font-semibold text-sm ${color || 'text-white'}`}>{value}</span>
        {subvalue && <p className="text-zinc-600 text-xs">{subvalue}</p>}
      </div>
    </div>
  );

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="font-display font-bold text-2xl md:text-3xl text-white">Reports</h1>
        <p className="text-zinc-400 text-sm mt-1">Visual breakdown of your finances</p>
      </div>

      {/* Summary cards row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'All-Time Income', value: allTime.income || 0, color: 'text-green-400' },
          { label: 'All-Time Expense', value: allTime.expense || 0, color: 'text-rose-400' },
          { label: 'This Month Income', value: thisMonth.income || 0, color: 'text-green-400' },
          { label: 'This Month Expense', value: thisMonth.expense || 0, color: 'text-rose-400' }
        ].map(item => (
          <div key={item.label} className="card p-4">
            <p className="text-zinc-500 text-xs mb-2">{item.label}</p>
            <p className={`font-display font-bold text-lg ${item.color}`}>
              {formatCurrency(item.value, currency)}
            </p>
          </div>
        ))}
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Bar chart — Monthly trend */}
        <div className="lg:col-span-3 card p-6">
          <h2 className="font-display font-bold text-white mb-1">Monthly Spending Trend</h2>
          <p className="text-zinc-500 text-xs mb-5">Income vs Expenses over last 6 months</p>
          {months.length === 0 ? (
            <div className="h-56 flex flex-col items-center justify-center text-zinc-600">
              <span className="text-4xl mb-3">📊</span>
              <p className="text-sm">No data yet to chart</p>
            </div>
          ) : (
            <div className="h-64">
              <Bar data={barData} options={barOptions} />
            </div>
          )}
        </div>

        {/* Pie chart — Category breakdown */}
        <div className="lg:col-span-2 card p-6">
          <h2 className="font-display font-bold text-white mb-1">Category Breakdown</h2>
          <p className="text-zinc-500 text-xs mb-5">Expenses by category this month</p>
          {catData.length === 0 ? (
            <div className="h-56 flex flex-col items-center justify-center text-zinc-600">
              <span className="text-4xl mb-3">🥧</span>
              <p className="text-sm">No expenses this month</p>
            </div>
          ) : (
            <div className="h-64">
              <Pie data={pieData} options={pieOptions} />
            </div>
          )}
        </div>
      </div>

      {/* Detailed stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Month comparison */}
        <div className="card p-6">
          <h2 className="font-display font-bold text-white mb-4">Month Comparison</h2>
          <StatRow
            label="This Month Income"
            value={formatCurrency(thisMonth.income || 0, currency)}
            color="text-green-400"
          />
          <StatRow
            label="This Month Expenses"
            value={formatCurrency(thisMonth.expense || 0, currency)}
            color="text-rose-400"
          />
          <StatRow
            label="This Month Savings"
            value={formatCurrency((thisMonth.income || 0) - (thisMonth.expense || 0), currency)}
            color={(thisMonth.income || 0) >= (thisMonth.expense || 0) ? 'text-green-400' : 'text-rose-400'}
          />
          <StatRow
            label="Last Month Expenses"
            value={formatCurrency(lastMonth.expense || 0, currency)}
            color="text-zinc-300"
          />
          {lastMonth.expense > 0 && thisMonth.expense > 0 && (
            <StatRow
              label="Month-over-Month Change"
              value={`${(((thisMonth.expense - lastMonth.expense) / lastMonth.expense) * 100).toFixed(1)}%`}
              color={thisMonth.expense > lastMonth.expense ? 'text-rose-400' : 'text-green-400'}
            />
          )}
        </div>

        {/* Category details */}
        <div className="card p-6">
          <h2 className="font-display font-bold text-white mb-4">Top Categories This Month</h2>
          {catData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-zinc-600">
              <span className="text-3xl mb-2">📂</span>
              <p className="text-sm">No expense data</p>
            </div>
          ) : (
            catData.slice(0, 6).map(cat => {
              const pct = (thisMonth.expense || 0) > 0
                ? Math.round((cat.total / thisMonth.expense) * 100)
                : 0;
              return (
                <div key={cat._id} className="py-3 border-b border-zinc-800 last:border-0">
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-zinc-300 font-medium">{cat._id}</span>
                    <span className="font-mono text-zinc-400">{formatCurrency(cat.total, currency)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, backgroundColor: getCategoryColor(cat._id) }}
                      />
                    </div>
                    <span className="text-xs text-zinc-600 w-8 text-right">{pct}%</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Budget summary in reports */}
      {budget && budget.monthly > 0 && (
        <div className="card p-6">
          <h2 className="font-display font-bold text-white mb-4">Budget Status</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Monthly Budget', value: formatCurrency(budget.monthly, currency), color: 'text-white' },
              { label: 'Amount Spent', value: formatCurrency(budget.spent, currency), color: 'text-rose-400' },
              { label: 'Remaining', value: formatCurrency(Math.max(0, budget.remaining), currency), color: 'text-green-400' },
              { label: 'Used', value: `${budget.percentage}%`, color: budget.isExceeded ? 'text-rose-400' : budget.percentage > 80 ? 'text-amber-400' : 'text-green-400' }
            ].map(item => (
              <div key={item.label} className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-800">
                <p className="text-zinc-500 text-xs mb-1">{item.label}</p>
                <p className={`font-display font-bold text-lg ${item.color}`}>{item.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 h-2 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                budget.isExceeded ? 'bg-rose-500' : budget.percentage > 80 ? 'bg-amber-500' : 'bg-green-500'
              }`}
              style={{ width: `${Math.min(budget.percentage, 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
