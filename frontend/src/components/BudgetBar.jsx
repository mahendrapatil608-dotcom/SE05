import { formatCurrency } from '../utils/helpers';

export default function BudgetBar({ budget, currency = 'INR' }) {
  if (!budget || budget.monthly === 0) return null;

  const pct = Math.min(budget.percentage, 100);
  const isWarning = budget.percentage >= 80 && !budget.isExceeded;
  const isDanger = budget.isExceeded;

  const barColor = isDanger
    ? 'bg-rose-500'
    : isWarning
    ? 'bg-amber-500'
    : 'bg-green-500';

  const textColor = isDanger ? 'text-rose-400' : isWarning ? 'text-amber-400' : 'text-green-400';

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="font-semibold text-white text-sm">Monthly Budget</h3>
          <p className="text-zinc-500 text-xs mt-0.5">
            {formatCurrency(budget.spent, currency)} of {formatCurrency(budget.monthly, currency)} used
          </p>
        </div>
        <span className={`font-display font-bold text-lg ${textColor}`}>
          {budget.percentage}%
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="flex justify-between mt-2">
        <span className="text-xs text-zinc-500">
          {isDanger ? (
            <span className="text-rose-400 font-semibold">⚠ Budget exceeded by {formatCurrency(budget.spent - budget.monthly, currency)}</span>
          ) : (
            `${formatCurrency(budget.remaining, currency)} remaining`
          )}
        </span>
        <span className="text-xs text-zinc-600">{formatCurrency(budget.monthly, currency)} total</span>
      </div>
    </div>
  );
}
