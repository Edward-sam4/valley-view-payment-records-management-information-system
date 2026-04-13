import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, 
  DollarSign, 
  TrendingUp, 
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentPayments, setRecentPayments] = useState([]);
  const [outstandingStudents, setOutstandingStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [statsRes, paymentsRes, outstandingRes] = await Promise.all([
        axios.get('http://localhost:5000/api/dashboard/stats', { headers }),
        axios.get('http://localhost:5000/api/dashboard/recent-payments', { headers }),
        axios.get('http://localhost:5000/api/dashboard/outstanding-students', { headers })
      ]);

      setStats(statsRes.data);
      setRecentPayments(paymentsRes.data);
      setOutstandingStudents(outstandingRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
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

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="container">
      <div className="header">
        <h1>Dashboard</h1>
        <p>Overview of payment records and financial status</p>
      </div>

      {/* Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        <div className="stat-card blue">
          <div className="icon">
            <Users size={24} />
          </div>
          <div className="label">Total Students</div>
          <div className="value">{stats?.totalStudents || 0}</div>
          <div style={{ fontSize: '0.875rem', color: '#10b981', marginTop: '0.5rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <ArrowUpRight size={16} />
              {stats?.activeStudents || 0} active
            </span>
          </div>
        </div>

        <div className="stat-card green">
          <div className="icon">
            <DollarSign size={24} />
          </div>
          <div className="label">Total Collected</div>
          <div className="value">{formatCurrency(stats?.totalAmount)}</div>
          <div style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem' }}>
            {stats?.totalPayments} transactions
          </div>
        </div>

        <div className="stat-card orange">
          <div className="icon">
            <TrendingUp size={24} />
          </div>
          <div className="label">Today's Collection</div>
          <div className="value">{formatCurrency(stats?.todayAmount)}</div>
          <div style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem' }}>
            {stats?.todayPayments} payments today
          </div>
        </div>

        <div className="stat-card red">
          <div className="icon">
            <AlertCircle size={24} />
          </div>
          <div className="label">Outstanding Balance</div>
          <div className="value">{formatCurrency(stats?.outstandingBalance)}</div>
          <div style={{ fontSize: '0.875rem', color: '#ef4444', marginTop: '0.5rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <ArrowDownRight size={16} />
              Pending payments
            </span>
          </div>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
        gap: '1.5rem'
      }}>
        {/* Recent Payments */}
        <div className="card">
          <div className="card-header">
            <h2>Recent Payments</h2>
          </div>
          {recentPayments.length === 0 ? (
            <div className="empty-state">
              <p>No payments recorded yet</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Receipt</th>
                  <th>Student</th>
                  <th>Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentPayments.map((payment) => (
                  <tr key={payment.id}>
                    <td style={{ fontSize: '0.875rem' }}>{payment.receipt_number}</td>
                    <td>
                      <div>{payment.student_name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                        {payment.class}
                      </div>
                    </td>
                    <td style={{ fontWeight: '600', color: '#10b981' }}>
                      {formatCurrency(payment.amount)}
                    </td>
                    <td style={{ fontSize: '0.875rem' }}>
                      {new Date(payment.payment_date).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Outstanding Balances */}
        <div className="card">
          <div className="card-header">
            <h2>Top Outstanding Balances</h2>
          </div>
          {outstandingStudents.length === 0 ? (
            <div className="empty-state">
              <p>No outstanding balances</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Class</th>
                  <th>Balance</th>
                </tr>
              </thead>
              <tbody>
                {outstandingStudents.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <div>{student.full_name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                        {student.student_id}
                      </div>
                    </td>
                    <td>{student.class}</td>
                    <td style={{ fontWeight: '600', color: '#ef4444' }}>
                      {formatCurrency(student.balance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
