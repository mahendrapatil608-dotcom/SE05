const User = require('../models/User');
const Transaction = require('../models/Transaction');

// @desc    Get budget status
// @route   GET /api/budget
// @access  Private
const getBudget = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const expenses = await Transaction.aggregate([
      { $match: { userId: req.user._id, type: 'expense', date: { $gte: startOfMonth } } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const totalExpenses = expenses[0]?.total || 0;
    const budget = user.monthlyBudget;
    const remaining = budget - totalExpenses;
    const percentage = budget > 0 ? Math.round((totalExpenses / budget) * 100) : 0;

    res.json({
      success: true,
      budget: {
        monthly: budget,
        spent: totalExpenses,
        remaining,
        percentage,
        isExceeded: totalExpenses > budget && budget > 0
      }
    });
  } catch (err) {
    console.error('Budget error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Update monthly budget
// @route   PUT /api/budget
// @access  Private
const updateBudget = async (req, res) => {
  try {
    const { monthlyBudget } = req.body;

    if (monthlyBudget === undefined || monthlyBudget < 0) {
      return res.status(400).json({ success: false, message: 'Invalid budget amount.' });
    }

    await User.findByIdAndUpdate(req.user._id, { monthlyBudget: parseFloat(monthlyBudget) });

    res.json({ success: true, message: 'Budget updated!' });
  } catch (err) {
    console.error('Update budget error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getBudget, updateBudget };
