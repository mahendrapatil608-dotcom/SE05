import { createContext, useContext, useState, useCallback } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const TransactionContext = createContext(null);

export const TransactionProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [budget, setBudget] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchTransactions = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const res = await api.get('/transactions/get', { params });
      setTransactions(res.data.transactions);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load transactions');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchSummary = useCallback(async () => {
    try {
      const res = await api.get('/transactions/summary');
      setSummary(res.data.summary);
    } catch (err) {
      console.error('Summary fetch error:', err);
    }
  }, []);

  const fetchBudget = useCallback(async () => {
    try {
      const res = await api.get('/budget');
      setBudget(res.data.budget);
    } catch (err) {
      console.error('Budget fetch error:', err);
    }
  }, []);

  const addTransaction = useCallback(async (data) => {
    const res = await api.post('/transactions/add', data);
    toast.success('Transaction added!');
    return res.data.transaction;
  }, []);

  const updateTransaction = useCallback(async (id, data) => {
    const res = await api.put(`/transactions/update/${id}`, data);
    toast.success('Transaction updated!');
    return res.data.transaction;
  }, []);

  const deleteTransaction = useCallback(async (id) => {
    await api.delete(`/transactions/delete/${id}`);
    setTransactions(prev => prev.filter(t => t._id !== id));
    toast.success('Transaction deleted');
  }, []);

  const updateBudget = useCallback(async (amount) => {
    await api.put('/budget', { monthlyBudget: amount });
    toast.success('Budget updated!');
    await fetchBudget();
  }, [fetchBudget]);

  return (
    <TransactionContext.Provider value={{
      transactions, summary, budget, loading,
      fetchTransactions, fetchSummary, fetchBudget,
      addTransaction, updateTransaction, deleteTransaction, updateBudget
    }}>
      {children}
    </TransactionContext.Provider>
  );
};

export const useTransactions = () => {
  const ctx = useContext(TransactionContext);
  if (!ctx) throw new Error('useTransactions must be used within TransactionProvider');
  return ctx;
};
