import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Plus, CreditCard, Edit, Trash2, Filter } from 'lucide-react';

function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingExpense, setEditingExpense] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    reason: '',
    amount: '',
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchExpenses();
  }, []);

  useEffect(() => {
    let filtered = expenses;
    if (searchTerm) {
      filtered = filtered.filter(expense => 
        expense.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        expense.contact?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        expense.reason?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    setExpenses(filtered);
  }, [searchTerm]);

  const fetchExpenses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/expenses', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setExpenses(response.data);
    } catch (error) {
      console.error('Error fetching expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (expense = null) => {
    if (expense) {
      setEditingExpense(expense);
      setFormData({
        name: expense.name || '',
        contact: expense.contact || '',
        reason: expense.reason || '',
        amount: expense.amount || '',
        date: expense.date || new Date().toISOString().split('T')[0]
      });
    } else {
      setEditingExpense(null);
      setFormData({
        name: '',
        contact: '',
        reason: '',
        amount: '',
        date: new Date().toISOString().split('T')[0]
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingExpense(null);
    setFormData({
      name: '',
      contact: '',
      reason: '',
      amount: '',
      date: new Date().toISOString().split('T')[0]
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      if (editingExpense) {
        await axios.put(`http://localhost:5000/api/expenses/${editingExpense.id}`, formData, { headers });
        alert('Expense updated successfully!');
      } else {
        await axios.post('http://localhost:5000/api/expenses', formData, { headers });
        alert('Expense recorded successfully!');
      }
      
      handleCloseModal();
      fetchExpenses();
    } catch (error) {
      console.error('Error saving expense:', error);
      alert('Error saving expense. Please try again.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/expenses/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert('Expense deleted successfully!');
        fetchExpenses();
      } catch (error) {
        console.error('Error deleting expense:', error);
        alert('Error deleting expense. Please try again.');
      }
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ug-UG', {
      style: 'currency',
      currency: 'UGX'
    }).format(amount || 0);
  };

  if (loading) return <div className="loading">Loading expenses...</div>;

  return (
    <div className="container" style={{ position: 'relative', zIndex: 1 }}>
      <div className="header">
        <h1>Expenses</h1>
        <p>Manage and track school expenses</p>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="search-bar">
            <Search size={20} style={{ color: '#6b7280', alignSelf: 'center' }} />
            <input
              type="text"
              placeholder="Search by name, contact, or reason..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={() => handleOpenModal()}>
            <Plus size={18} />
            Add Expense
          </button>
        </div>

        {expenses.length === 0 ? (
          <div className="empty-state">
            <CreditCard size={64} />
            <p>No expenses recorded yet</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Name</th>
                <th>Contact</th>
                <th>Reason</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((expense) => (
                <tr key={expense.id}>
                  <td>{new Date(expense.date).toLocaleDateString()}</td>
                  <td style={{ fontWeight: '500' }}>{expense.name}</td>
                  <td>{expense.contact}</td>
                  <td>{expense.reason}</td>
                  <td style={{ fontWeight: '600', color: '#ef4444' }}>
                    {formatCurrency(expense.amount)}
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => handleOpenModal(expense)}
                      style={{ marginRight: '0.5rem' }}
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(expense.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add/Edit Expense Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal} style={{ zIndex: 2 }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingExpense ? 'Edit Expense' : 'Add Expense'}</h3>
              <button className="modal-close" onClick={handleCloseModal}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter name"
                />
              </div>

              <div className="form-group">
                <label>Contact *</label>
                <input
                  type="text"
                  required
                  value={formData.contact}
                  onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                  placeholder="Enter contact information"
                />
              </div>

              <div className="form-group">
                <label>Reason *</label>
                <textarea
                  required
                  rows="3"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  placeholder="Enter expense reason"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Amount (UGX) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="Enter amount"
                  />
                </div>
                <div className="form-group">
                  <label>Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingExpense ? 'Update Expense' : 'Add Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Expenses;
