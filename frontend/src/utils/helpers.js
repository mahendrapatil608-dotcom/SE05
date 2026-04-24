export const formatCurrency = (amount, currency = 'INR') => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0
  }).format(amount || 0);
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

export const formatMonthYear = (year, month) => {
  return new Date(year, month - 1).toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric'
  });
};

export const getCategoryIcon = (category) => {
  const icons = {
    Food: '🍔',
    Travel: '✈️',
    Shopping: '🛍️',
    Bills: '📄',
    Salary: '💼',
    Entertainment: '🎬',
    Health: '🏥',
    Education: '📚',
    Investment: '📈',
    Other: '📦'
  };
  return icons[category] || '📦';
};

export const getCategoryColor = (category) => {
  const colors = {
    Food: '#f59e0b',
    Travel: '#3b82f6',
    Shopping: '#8b5cf6',
    Bills: '#ef4444',
    Salary: '#22c55e',
    Entertainment: '#ec4899',
    Health: '#06b6d4',
    Education: '#f97316',
    Investment: '#10b981',
    Other: '#71717a'
  };
  return colors[category] || '#71717a';
};

export const CATEGORIES = [
  'Food', 'Travel', 'Shopping', 'Bills', 'Salary',
  'Entertainment', 'Health', 'Education', 'Investment', 'Other'
];
