import { Pencil, Trash2 } from 'lucide-react';
import { formatCurrency, formatDate, getCategoryIcon } from '../utils/helpers';

export default function TransactionItem({ transaction, onEdit, onDelete, currency = 'INR' }) {
  const isIncome = transaction.type === 'income';

  return (
    <div className="flex items-center gap-4 p-4 rounded-xl bg-zinc-800/40 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/60 transition-all duration-200 group">
      {/* Category Icon */}
      <div className="w-10 h-10 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-lg shrink-0">
        {getCategoryIcon(transaction.category)}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="font-semibold text-white text-sm truncate">
            {transaction.description || transaction.category}
          </p>
          <span className={`hidden sm:inline-flex text-xs px-2 py-0.5 rounded-full font-medium ${
            isIncome ? 'bg-green-500/10 text-green-400' : 'bg-zinc-700 text-zinc-400'
          }`}>
            {transaction.category}
          </span>
        </div>
        <p className="text-zinc-500 text-xs mt-0.5">{formatDate(transaction.date)}</p>
      </div>

      {/* Amount */}
      <div className="text-right">
        <p className={`font-display font-bold text-base ${isIncome ? 'text-green-400' : 'text-rose-400'}`}>
          {isIncome ? '+' : '-'}{formatCurrency(transaction.amount, currency)}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onEdit(transaction)}
          className="w-8 h-8 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-zinc-400 hover:text-white flex items-center justify-center transition-all"
        >
          <Pencil size={14} />
        </button>
        <button
          onClick={() => onDelete(transaction._id)}
          className="w-8 h-8 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 flex items-center justify-center transition-all"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
