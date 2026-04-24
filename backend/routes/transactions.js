const express = require('express');
const router = express.Router();
const {
  addTransaction,
  getTransactions,
  updateTransaction,
  deleteTransaction,
  getSummary
} = require('../controllers/transactionController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/add', addTransaction);
router.get('/get', getTransactions);
router.get('/summary', getSummary);
router.put('/update/:id', updateTransaction);
router.delete('/delete/:id', deleteTransaction);

module.exports = router;
