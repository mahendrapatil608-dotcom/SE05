const Transaction = require('../models/Transaction');

// @desc    Add transaction
// @route   POST /api/transactions/add
// @access  Private
const addTransaction = async (req, res) => {
  try {
    const { amount, category, type, description, date } = req.body;

    if (!amount || !category || !type) {
      return res.status(400).json({ success: false, message: 'Amount, category, and type are required.' });
    }

    const transaction = await Transaction.create({
      userId: req.user._id,
      amount: parseFloat(amount),
      category,
      type,
      description: description || '',
      date: date ? new Date(date) : new Date()
    });

    res.status(201).json({ success: true, message: 'Transaction added!', transaction });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join('. ') });
    }
    console.error('Add transaction error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Get all transactions for user
// @route   GET /api/transactions/get
// @access  Private
const getTransactions = async (req, res) => {
  try {
    const { type, category, startDate, endDate, page = 1, limit = 50 } = req.query;

    const filter = { userId: req.user._id };
    if (type) filter.type = type;
    if (category) filter.category = category;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [transactions, total] = await Promise.all([
      Transaction.find(filter)
        .sort({ date: -1, createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Transaction.countDocuments(filter)
    ]);

    res.json({ success: true, transactions, total, page: parseInt(page) });
  } catch (err) {
    console.error('Get transactions error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Update transaction
// @route   PUT /api/transactions/update/:id
// @access  Private
const updateTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }

    const { amount, category, type, description, date } = req.body;
    if (amount !== undefined) transaction.amount = parseFloat(amount);
    if (category) transaction.category = category;
    if (type) transaction.type = type;
    if (description !== undefined) transaction.description = description;
    if (date) transaction.date = new Date(date);

    await transaction.save();

    res.json({ success: true, message: 'Transaction updated!', transaction });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join('. ') });
    }
    console.error('Update transaction error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Delete transaction
// @route   DELETE /api/transactions/delete/:id
// @access  Private
const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }

    res.json({ success: true, message: 'Transaction deleted!' });
  } catch (err) {
    console.error('Delete transaction error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// @desc    Get summary stats
// @route   GET /api/transactions/summary
// @access  Private
const getSummary = async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const [allTime, thisMonth, lastMonth, categoryBreakdown, monthlyTrend] = await Promise.all([
      // All time totals
      Transaction.aggregate([
        { $match: { userId: req.user._id } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } }
      ]),
      // This month
      Transaction.aggregate([
        { $match: { userId: req.user._id, date: { $gte: startOfMonth } } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } }
      ]),
      // Last month
      Transaction.aggregate([
        { $match: { userId: req.user._id, date: { $gte: startOfLastMonth, $lte: endOfLastMonth } } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } }
      ]),
      // Category breakdown (this month expenses)
      Transaction.aggregate([
        { $match: { userId: req.user._id, type: 'expense', date: { $gte: startOfMonth } } },
        { $group: { _id: '$category', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } }
      ]),
      // Monthly trend (last 6 months)
      Transaction.aggregate([
        {
          $match: {
            userId: req.user._id,
            date: { $gte: new Date(now.getFullYear(), now.getMonth() - 5, 1) }
          }
        },
        {
          $group: {
            _id: {
              year: { $year: '$date' },
              month: { $month: '$date' },
              type: '$type'
            },
            total: { $sum: '$amount' }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ])
    ]);

    const toMap = (arr) => {
      const m = { income: 0, expense: 0 };
      arr.forEach((item) => { m[item._id] = item.total; });
      return m;
    };

    res.json({
      success: true,
      summary: {
        allTime: toMap(allTime),
        thisMonth: toMap(thisMonth),
        lastMonth: toMap(lastMonth),
        categoryBreakdown,
        monthlyTrend
      }
    });
  } catch (err) {
    console.error('Summary error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { addTransaction, getTransactions, updateTransaction, deleteTransaction, getSummary };
