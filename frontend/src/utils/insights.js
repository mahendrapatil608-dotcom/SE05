export const generateInsights = (summary, budget) => {
  const insights = [];
  if (!summary) return insights;

  const { thisMonth, lastMonth, categoryBreakdown } = summary;
  const income = thisMonth?.income || 0;
  const expense = thisMonth?.expense || 0;
  const lastExpense = lastMonth?.expense || 0;
  const savings = income - expense;
  const savingsRate = income > 0 ? (savings / income) * 100 : 0;

  // Savings insight
  if (income > 0) {
    if (savingsRate >= 30) {
      insights.push({ type: 'success', icon: '🎉', text: `Excellent! You're saving ${Math.round(savingsRate)}% of your income this month.` });
    } else if (savingsRate >= 10) {
      insights.push({ type: 'info', icon: '💡', text: `You're saving ${Math.round(savingsRate)}% of your income. Aim for 30%!` });
    } else if (expense > income) {
      insights.push({ type: 'danger', icon: '🚨', text: `You're spending ₹${(expense - income).toLocaleString()} more than you earn this month.` });
    } else {
      insights.push({ type: 'warning', icon: '⚠️', text: `Low savings rate (${Math.round(savingsRate)}%). Try to cut discretionary spending.` });
    }
  }

  // Month-over-month comparison
  if (lastExpense > 0) {
    const change = ((expense - lastExpense) / lastExpense) * 100;
    if (change > 20) {
      insights.push({ type: 'warning', icon: '📈', text: `Expenses are up ${Math.round(change)}% compared to last month.` });
    } else if (change < -10) {
      insights.push({ type: 'success', icon: '📉', text: `Great job! Expenses dropped ${Math.round(Math.abs(change))}% vs last month.` });
    }
  }

  // Category insights
  if (categoryBreakdown?.length > 0) {
    const topCategory = categoryBreakdown[0];
    if (topCategory.total > expense * 0.4) {
      insights.push({ type: 'warning', icon: '🔍', text: `${topCategory._id} is your biggest expense at ₹${topCategory.total.toLocaleString()} — ${Math.round((topCategory.total / expense) * 100)}% of total.` });
    }

    const foodItem = categoryBreakdown.find(c => c._id === 'Food');
    if (foodItem && income > 0 && foodItem.total > income * 0.2) {
      insights.push({ type: 'warning', icon: '🍔', text: `You spend too much on food (₹${foodItem.total.toLocaleString()}). Try meal planning to save more.` });
    }

    const entertainItem = categoryBreakdown.find(c => c._id === 'Entertainment');
    if (entertainItem && income > 0 && entertainItem.total > income * 0.15) {
      insights.push({ type: 'info', icon: '🎬', text: `Entertainment spending is high at ₹${entertainItem.total.toLocaleString()}. Consider free alternatives.` });
    }
  }

  // Budget insight
  if (budget?.monthly > 0) {
    if (budget.isExceeded) {
      insights.push({ type: 'danger', icon: '💸', text: `Budget exceeded! You've spent ₹${(budget.spent - budget.monthly).toLocaleString()} over your ₹${budget.monthly.toLocaleString()} budget.` });
    } else if (budget.percentage > 80) {
      insights.push({ type: 'warning', icon: '⏳', text: `Budget alert: ${budget.percentage}% used. Only ₹${budget.remaining.toLocaleString()} remaining.` });
    }
  }

  // No transactions
  if (income === 0 && expense === 0) {
    insights.push({ type: 'info', icon: '📊', text: 'No transactions this month yet. Start tracking to get personalized insights!' });
  }

  return insights.slice(0, 4);
};
