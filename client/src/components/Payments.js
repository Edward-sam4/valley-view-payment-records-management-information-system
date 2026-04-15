import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Plus, Receipt, Download, Filter } from 'lucide-react';

function Payments() {
  const [payments, setPayments] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [termFilter, setTermFilter] = useState('');
  const [academicYearFilter, setAcademicYearFilter] = useState('');

  const [formData, setFormData] = useState({
    studentId: '',
    amount: '',
    paymentMethod: 'Cash',
    term: '',
    academicYear: '',
    description: ''
  });

  useEffect(() => {
    fetchPayments();
    fetchStudents();
  }, []);

  useEffect(() => {
    let filtered = payments;
    if (searchTerm) {
      filtered = filtered.filter(p => 
        p.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.receipt_number?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (termFilter) {
      filtered = filtered.filter(p => p.term === termFilter);
    }
    if (academicYearFilter) {
      filtered = filtered.filter(p => p.academic_year === academicYearFilter);
    }
    setPayments(filtered);
  }, [searchTerm, termFilter, academicYearFilter]);

  const fetchPayments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/payments', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPayments(response.data);
    } catch (error) {
      console.error('Error fetching payments:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/students', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(response.data.filter(s => s.status === 'active'));
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const handleOpenModal = () => {
    setFormData({
      studentId: '',
      amount: '',
      paymentMethod: 'Cash',
      term: '',
      academicYear: '',
      description: ''
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setFormData({
      studentId: '',
      amount: '',
      paymentMethod: 'Cash',
      term: '',
      academicYear: '',
      description: ''
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const response = await axios.post('http://localhost:5000/api/payments', formData, { headers });
      
      alert(`Payment recorded successfully!\nReceipt Number: ${response.data.receiptNumber}`);
      handleCloseModal();
      fetchPayments();
    } catch (error) {
      console.error('Error recording payment:', error);
      alert('Error recording payment. Please try again.');
    }
  };

  const handleViewReceipt = (payment) => {
    setSelectedPayment(payment);
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Receipt - ${payment.receipt_number}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; max-width: 600px; margin: 0 auto; }
            .header { text-align: center; border-bottom: 2px solid #1e40af; padding-bottom: 20px; margin-bottom: 20px; }
            .header h1 { color: #1e40af; margin: 0; }
            .header p { color: #6b7280; margin: 5px 0 0; }
            .receipt-info { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
            .receipt-info div { margin-bottom: 10px; }
            .receipt-info label { font-weight: bold; color: #374151; }
            .receipt-info span { color: #6b7280; }
            .amount { font-size: 24px; font-weight: bold; color: #10b981; text-align: center; margin: 20px 0; }
            .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 12px; }
            @media print { body { padding: 20px; } }
          </style>
        </head>
        <body>
          <div class="header">
            <div style="text-align: center; margin-bottom: 15px;">
              <img src="/logo.webp" alt="Valley View Logo" style="width: 80px; height: 80px; object-fit: contain;" />
            </div>
            <h1>VALLEY VIEW SECONDARY SCHOOL</h1>
            <p>Payment Record Management System</p>
          </div>
          <div class="receipt-info">
            <div><label>Receipt No:</label> <span>${payment.receipt_number}</span></div>
            <div><label>Date:</label> <span>${new Date(payment.payment_date).toLocaleDateString()}</span></div>
            <div><label>Student:</label> <span>${payment.student_name}</span></div>
            <div><label>Class:</label> <span>${payment.class}</span></div>
            <div><label>Student ID:</label> <span>${payment.student_id}</span></div>
            <div><label>Payment Method:</label> <span>${payment.payment_method}</span></div>
          </div>
          ${payment.term ? `<div style="margin-bottom: 10px;"><label>Term:</label> <span>${payment.term}</span></div>` : ''}
          ${payment.academic_year ? `<div style="margin-bottom: 10px;"><label>Academic Year:</label> <span>${payment.academic_year}</span></div>` : ''}
          ${payment.description ? `<div style="margin-bottom: 10px;"><label>Description:</label> <span>${payment.description}</span></div>` : ''}
          <div class="amount">UGX ${new Intl.NumberFormat('ug-UG').format(payment.amount)}</div>
          <div class="footer">
            <p>This is an official receipt from Valley View Secondary School</p>
            <p>Generated on ${new Date().toLocaleString()}</p>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ug-UG', {
      style: 'currency',
      currency: 'UGX'
    }).format(amount || 0);
  };

  const terms = [...new Set(payments.map(p => p.term))].filter(Boolean);
  const academicYears = [...new Set(payments.map(p => p.academic_year))].filter(Boolean);

  if (loading) return <div className="loading">Loading payments...</div>;

  return (
    <div className="container" style={{ position: 'relative' }}>
      {/* Watermark Logo */}
      <div style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 0,
        opacity: 0.05,
        pointerEvents: 'none',
        width: '400px',
        height: '400px'
      }}>
        <img 
          src="/logo.webp" 
          alt="Watermark" 
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain'
          }}
        />
      </div>
      
      <div className="header" style={{ position: 'relative', zIndex: 1 }}>
        <h1>Payments</h1>
        <p>Record and manage student fee payments</p>
      </div>

      <div className="card" style={{ position: 'relative', zIndex: 1 }}>
        <div className="card-header">
          <div style={{ display: 'flex', gap: '1rem', flex: 1, flexWrap: 'wrap' }}>
            <div className="search-bar">
              <Search size={20} style={{ color: '#6b7280', alignSelf: 'center' }} />
              <input
                type="text"
                placeholder="Search by student name or receipt..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select
              value={termFilter}
              onChange={(e) => setTermFilter(e.target.value)}
              style={{
                padding: '0.5rem 1rem',
                border: '1px solid #d1d5db',
                borderRadius: '6px'
              }}
            >
              <option value="">All Terms</option>
              {terms.map(term => (
                <option key={term} value={term}>{term}</option>
              ))}
            </select>
            <select
              value={academicYearFilter}
              onChange={(e) => setAcademicYearFilter(e.target.value)}
              style={{
                padding: '0.5rem 1rem',
                border: '1px solid #d1d5db',
                borderRadius: '6px'
              }}
            >
              <option value="">All Academic Years</option>
              {academicYears.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
          <button className="btn btn-primary" onClick={handleOpenModal}>
            <Plus size={18} />
            Record Payment
          </button>
        </div>

        {payments.length === 0 ? (
          <div className="empty-state">
            <Receipt size={64} />
            <p>No payments recorded yet</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Receipt No</th>
                <th>Date</th>
                <th>Student</th>
                <th>Class</th>
                <th>Term</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
                    {payment.receipt_number}
                  </td>
                  <td>{new Date(payment.payment_date).toLocaleDateString()}</td>
                  <td>
                    <div style={{ fontWeight: '500' }}>{payment.student_name}</div>
                    <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                      {payment.student_id}
                    </div>
                  </td>
                  <td>{payment.class}</td>
                  <td>{payment.term || '-'}</td>
                  <td style={{ fontWeight: '600', color: '#10b981' }}>
                    {formatCurrency(payment.amount)}
                  </td>
                  <td>{payment.payment_method}</td>
                  <td>
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => handleViewReceipt(payment)}
                    >
                      <Receipt size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Record Payment Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal} style={{ zIndex: 2 }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Record Payment</h3>
              <button className="modal-close" onClick={handleCloseModal}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Student *</label>
                <select
                  required
                  value={formData.studentId}
                  onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                >
                  <option value="">Select Student</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.full_name} ({student.class}) - Balance: {formatCurrency(student.balance)}
                    </option>
                  ))}
                </select>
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
                  />
                </div>
                <div className="form-group">
                  <label>Payment Method *</label>
                  <select
                    required
                    value={formData.paymentMethod}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                  >
                    <option value="Cash">Cash</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Mobile Money">Mobile Money</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Term</label>
                  <select
                    value={formData.term}
                    onChange={(e) => setFormData({ ...formData, term: e.target.value })}
                  >
                    <option value="">Select Term</option>
                    <option value="Term 1">Term 1</option>
                    <option value="Term 2">Term 2</option>
                    <option value="Term 3">Term 3</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Academic Year</label>
                  <input
                    type="text"
                    value={formData.academicYear}
                    onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                    placeholder="e.g., 2025/2026"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Payment description or notes..."
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Record Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Payments;
