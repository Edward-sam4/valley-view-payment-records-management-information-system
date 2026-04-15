import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Download, Calendar, TrendingUp, DollarSign, Users, AlertCircle } from 'lucide-react';

function Reports() {
  const [summary, setSummary] = useState(null);
  const [paymentsByClass, setPaymentsByClass] = useState([]);
  const [outstandingBalances, setOutstandingBalances] = useState([]);
  const [dailyCollections, setDailyCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('summary');

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [summaryRes, classRes, outstandingRes, dailyRes] = await Promise.all([
        axios.get('http://localhost:5000/api/reports/summary', { headers }),
        axios.get('http://localhost:5000/api/reports/payments-by-class', { headers }),
        axios.get('http://localhost:5000/api/reports/outstanding-balances', { headers }),
        axios.get('http://localhost:5000/api/reports/daily-collections', { headers })
      ]);

      setSummary(summaryRes.data);
      setPaymentsByClass(classRes.data);
      setOutstandingBalances(outstandingRes.data);
      setDailyCollections(dailyRes.data);
    } catch (error) {
      console.error('Error fetching report data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ug-UG', {
      style: 'currency',
      currency: 'UGX'
    }).format(amount || 0);
  };

  const exportToCSV = (data, filename) => {
    if (!data || data.length === 0) return;

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) return <div className="loading">Loading reports...</div>;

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
        <h1>Financial Reports</h1>
        <p>Comprehensive financial analysis and statistics</p>
      </div>

      {/* Tab Navigation */}
      <div style={{
        display: 'flex',
        gap: '0.5rem',
        marginBottom: '2rem',
        borderBottom: '1px solid #e5e7eb',
        paddingBottom: '0.5rem',
        position: 'relative',
        zIndex: 1
      }}>
        {['summary', 'by-class', 'outstanding', 'daily'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '0.5rem 1rem',
              background: activeTab === tab ? '#1e40af' : 'transparent',
              color: activeTab === tab ? 'white' : '#6b7280',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: '500',
              fontSize: '0.875rem'
            }}
          >
            {tab.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
          </button>
        ))}
      </div>

      {/* Summary Tab */}
      {activeTab === 'summary' && summary && (
        <div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '1.5rem',
            marginBottom: '2rem',
            position: 'relative',
            zIndex: 1
          }}>
            <div className="stat-card blue">
              <div className="icon">
                <Users size={24} />
              </div>
              <div className="label">Total Students</div>
              <div className="value">{summary.total_students || 0}</div>
            </div>

            <div className="stat-card green">
              <div className="icon">
                <DollarSign size={24} />
              </div>
              <div className="label">Total Fees Required</div>
              <div className="value">{formatCurrency(summary.total_fees_required)}</div>
            </div>

            <div className="stat-card orange">
              <div className="icon">
                <TrendingUp size={24} />
              </div>
              <div className="label">Total Collected</div>
              <div className="value">{formatCurrency(summary.total_amount_paid)}</div>
            </div>

            <div className="stat-card red">
              <div className="icon">
                <AlertCircle size={24} />
              </div>
              <div className="label">Outstanding Balance</div>
              <div className="value">{formatCurrency(summary.total_outstanding_balance)}</div>
            </div>
          </div>

          <div className="card" style={{ position: 'relative', zIndex: 1 }}>
            <div className="card-header">
              <h2>Collection Summary</h2>
            </div>
            <table>
              <tbody>
                <tr>
                  <td style={{ fontWeight: '600' }}>Total Transactions</td>
                  <td>{summary.total_payments || 0}</td>
                </tr>
                <tr>
                  <td style={{ fontWeight: '600' }}>Total Amount Collected</td>
                  <td style={{ fontWeight: '600', color: '#10b981' }}>
                    {formatCurrency(summary.total_collected)}
                  </td>
                </tr>
                <tr>
                  <td style={{ fontWeight: '600' }}>Collection Rate</td>
                  <td>
                    {summary.total_fees_required > 0 
                      ? ((summary.total_amount_paid / summary.total_fees_required) * 100).toFixed(1)
                      : 0}%
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* By Class Tab */}
      {activeTab === 'by-class' && (
        <div className="card">
          <div className="card-header">
            <h2>Payments by Class</h2>
            <button 
              className="btn btn-secondary"
              onClick={() => exportToCSV(paymentsByClass, 'payments-by-class.csv')}
            >
              <Download size={18} />
              Export CSV
            </button>
          </div>
          {paymentsByClass.length === 0 ? (
            <div className="empty-state">
              <p>No data available</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Class</th>
                  <th>Students</th>
                  <th>Total Fees</th>
                  <th>Total Paid</th>
                  <th>Outstanding</th>
                  <th>Collection Rate</th>
                </tr>
              </thead>
              <tbody>
                {paymentsByClass.map((item) => (
                  <tr key={item.class}>
                    <td style={{ fontWeight: '600' }}>{item.class}</td>
                    <td>{item.student_count}</td>
                    <td>{formatCurrency(item.total_fees)}</td>
                    <td style={{ color: '#10b981' }}>{formatCurrency(item.total_paid)}</td>
                    <td style={{ color: '#ef4444', fontWeight: '600' }}>
                      {formatCurrency(item.total_balance)}
                    </td>
                    <td>
                      <span className={`badge ${
                        (item.total_paid / item.total_fees) >= 0.8 ? 'badge-success' : 
                        (item.total_paid / item.total_fees) >= 0.5 ? 'badge-warning' : 'badge-danger'
                      }`}>
                        {item.total_fees > 0 
                          ? ((item.total_paid / item.total_fees) * 100).toFixed(1)
                          : 0}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Outstanding Balances Tab */}
      {activeTab === 'outstanding' && (
        <div className="card">
          <div className="card-header">
            <h2>Outstanding Balances</h2>
            <button 
              className="btn btn-secondary"
              onClick={() => exportToCSV(outstandingBalances, 'outstanding-balances.csv')}
            >
              <Download size={18} />
              Export CSV
            </button>
          </div>
          {outstandingBalances.length === 0 ? (
            <div className="empty-state">
              <AlertCircle size={64} />
              <p>No outstanding balances</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Full Name</th>
                  <th>Class</th>
                  <th>Parent Name</th>
                  <th>Parent Phone</th>
                  <th>Total Fees</th>
                  <th>Paid</th>
                  <th>Balance</th>
                </tr>
              </thead>
              <tbody>
                {outstandingBalances.map((student) => (
                  <tr key={student.id}>
                    <td>{student.student_id}</td>
                    <td style={{ fontWeight: '500' }}>{student.full_name}</td>
                    <td>{student.class}</td>
                    <td>{student.parent_name || '-'}</td>
                    <td>{student.parent_phone || '-'}</td>
                    <td>{formatCurrency(student.total_fees)}</td>
                    <td style={{ color: '#10b981' }}>{formatCurrency(student.amount_paid)}</td>
                    <td style={{ fontWeight: '600', color: '#ef4444' }}>
                      {formatCurrency(student.balance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Daily Collections Tab */}
      {activeTab === 'daily' && (
        <div className="card">
          <div className="card-header">
            <h2>Daily Collections</h2>
            <button 
              className="btn btn-secondary"
              onClick={() => exportToCSV(dailyCollections, 'daily-collections.csv')}
            >
              <Download size={18} />
              Export CSV
            </button>
          </div>
          {dailyCollections.length === 0 ? (
            <div className="empty-state">
              <Calendar size={64} />
              <p>No daily collection data available</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Transactions</th>
                  <th>Total Amount</th>
                </tr>
              </thead>
              <tbody>
                {dailyCollections.map((item) => (
                  <tr key={item.date}>
                    <td style={{ fontWeight: '500' }}>{item.date}</td>
                    <td>{item.transaction_count}</td>
                    <td style={{ fontWeight: '600', color: '#10b981' }}>
                      {formatCurrency(item.total_amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

export default Reports;
