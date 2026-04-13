const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = 'valley-view-secret-key-2026';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'client/build')));

// Database initialization
const db = new sqlite3.Database('./valley_view.db', (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Initialize database tables
function initializeDatabase() {
  db.serialize(() => {
    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      full_name TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Students table
    db.run(`CREATE TABLE IF NOT EXISTS students (
      id TEXT PRIMARY KEY,
      student_id TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      class TEXT NOT NULL,
      gender TEXT,
      parent_name TEXT,
      parent_phone TEXT,
      date_of_admission DATETIME DEFAULT CURRENT_TIMESTAMP,
      total_fees REAL DEFAULT 0,
      amount_paid REAL DEFAULT 0,
      balance REAL DEFAULT 0,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Fee structure table
    db.run(`CREATE TABLE IF NOT EXISTS fee_structure (
      id TEXT PRIMARY KEY,
      class TEXT NOT NULL,
      term TEXT NOT NULL,
      amount REAL NOT NULL,
      description TEXT,
      academic_year TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Payments table
    db.run(`CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      amount REAL NOT NULL,
      payment_method TEXT NOT NULL,
      payment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      term TEXT,
      academic_year TEXT,
      receipt_number TEXT UNIQUE NOT NULL,
      received_by TEXT NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id) REFERENCES students(id)
    )`);

    // Audit logs table
    db.run(`CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT,
      details TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Create default admin user
    const adminPassword = bcrypt.hashSync('admin123', 10);
    db.run(`INSERT OR IGNORE INTO users (id, username, password, role, full_name) 
      VALUES (?, ?, ?, ?, ?)`,
      [uuidv4(), 'admin', adminPassword, 'admin', 'System Administrator']
    );

    // Create default bursar user
    const bursarPassword = bcrypt.hashSync('bursar123', 10);
    db.run(`INSERT OR IGNORE INTO users (id, username, password, role, full_name) 
      VALUES (?, ?, ?, ?, ?)`,
      [uuidv4(), 'bursar', bursarPassword, 'bursar', 'School Bursar']
    );
  });
}

// Middleware to verify JWT token
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
}

// Helper function to log audit events
function logAudit(userId, action, entityType, entityId, details) {
  const logId = uuidv4();
  db.run(`INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id, details) 
    VALUES (?, ?, ?, ?, ?, ?)`,
    [logId, userId, action, entityType, entityId, JSON.stringify(details)]
  );
}

// ==================== AUTH ROUTES ====================

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    bcrypt.compare(password, user.password, (err, result) => {
      if (err) {
        return res.status(500).json({ error: 'Authentication error' });
      }
      if (!result) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role, fullName: user.full_name },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      logAudit(user.id, 'LOGIN', 'USER', user.id, { username });

      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          role: user.role,
          fullName: user.full_name
        }
      });
    });
  });
});

app.get('/api/auth/verify', authenticateToken, (req, res) => {
  res.json({ user: req.user });
});

// ==================== USER ROUTES ====================

app.get('/api/users', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  db.all('SELECT id, username, role, full_name, created_at FROM users', [], (err, users) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(users);
  });
});

app.post('/api/users', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  const { username, password, role, fullName } = req.body;
  const userId = uuidv4();
  const hashedPassword = bcrypt.hashSync(password, 10);

  db.run(`INSERT INTO users (id, username, password, role, full_name) 
    VALUES (?, ?, ?, ?, ?)`,
    [userId, username, hashedPassword, role, fullName],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Error creating user' });
      }
      logAudit(req.user.id, 'CREATE', 'USER', userId, { username, role });
      res.json({ id: userId, username, role, fullName });
    }
  );
});

// ==================== STUDENT ROUTES ====================

app.get('/api/students', authenticateToken, (req, res) => {
  const { search, class: classFilter, status } = req.query;
  let query = 'SELECT * FROM students WHERE 1=1';
  const params = [];

  if (search) {
    query += ' AND (full_name LIKE ? OR student_id LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }
  if (classFilter) {
    query += ' AND class = ?';
    params.push(classFilter);
  }
  if (status) {
    query += ' AND status = ?';
    params.push(status);
  }

  query += ' ORDER BY created_at DESC';

  db.all(query, params, (err, students) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(students);
  });
});

app.get('/api/students/:id', authenticateToken, (req, res) => {
  db.get('SELECT * FROM students WHERE id = ?', [req.params.id], (err, student) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
    res.json(student);
  });
});

app.post('/api/students', authenticateToken, (req, res) => {
  const { studentId, fullName, class: studentClass, gender, parentName, parentPhone, totalFees } = req.body;
  const id = uuidv4();

  db.run(`INSERT INTO students (id, student_id, full_name, class, gender, parent_name, parent_phone, total_fees, balance) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, studentId, fullName, studentClass, gender, parentName, parentPhone, totalFees, totalFees],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      logAudit(req.user.id, 'CREATE', 'STUDENT', id, { studentId, fullName });
      res.json({ id, studentId, fullName, class: studentClass, totalFees, balance: totalFees });
    }
  );
});

app.put('/api/students/:id', authenticateToken, (req, res) => {
  const { fullName, class: studentClass, gender, parentName, parentPhone, totalFees, status } = req.body;

  db.run(`UPDATE students SET full_name = ?, class = ?, gender = ?, parent_name = ?, 
    parent_phone = ?, total_fees = ?, status = ? WHERE id = ?`,
    [fullName, studentClass, gender, parentName, parentPhone, totalFees, status, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      logAudit(req.user.id, 'UPDATE', 'STUDENT', req.params.id, { fullName });
      res.json({ message: 'Student updated successfully' });
    }
  );
});

app.delete('/api/students/:id', authenticateToken, (req, res) => {
  db.run('DELETE FROM students WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    logAudit(req.user.id, 'DELETE', 'STUDENT', req.params.id, {});
    res.json({ message: 'Student deleted successfully' });
  });
});

// ==================== PAYMENT ROUTES ====================

app.get('/api/payments', authenticateToken, (req, res) => {
  const { startDate, endDate, studentId, term, academicYear } = req.query;
  let query = `SELECT p.*, s.student_id, s.full_name as student_name, s.class 
    FROM payments p 
    JOIN students s ON p.student_id = s.id 
    WHERE 1=1`;
  const params = [];

  if (startDate) {
    query += ' AND p.payment_date >= ?';
    params.push(startDate);
  }
  if (endDate) {
    query += ' AND p.payment_date <= ?';
    params.push(endDate);
  }
  if (studentId) {
    query += ' AND p.student_id = ?';
    params.push(studentId);
  }
  if (term) {
    query += ' AND p.term = ?';
    params.push(term);
  }
  if (academicYear) {
    query += ' AND p.academic_year = ?';
    params.push(academicYear);
  }

  query += ' ORDER BY p.payment_date DESC';

  db.all(query, params, (err, payments) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(payments);
  });
});

app.get('/api/payments/:id', authenticateToken, (req, res) => {
  db.get(`SELECT p.*, s.student_id, s.full_name as student_name, s.class, u.full_name as received_by_name 
    FROM payments p 
    JOIN students s ON p.student_id = s.id 
    LEFT JOIN users u ON p.received_by = u.id 
    WHERE p.id = ?`, [req.params.id], (err, payment) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    res.json(payment);
  });
});

app.post('/api/payments', authenticateToken, (req, res) => {
  const { studentId, amount, paymentMethod, term, academicYear, description } = req.body;
  const paymentId = uuidv4();
  const receiptNumber = `RCP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  db.serialize(() => {
    // Insert payment
    db.run(`INSERT INTO payments (id, student_id, amount, payment_method, term, academic_year, receipt_number, received_by, description) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [paymentId, studentId, amount, paymentMethod, term, academicYear, receiptNumber, req.user.id, description],
      function(err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        // Update student balance
        db.run(`UPDATE students SET amount_paid = amount_paid + ?, balance = total_fees - amount_paid - ? 
          WHERE id = ?`,
          [amount, amount, studentId],
          function(err) {
            if (err) {
              console.error('Error updating student balance:', err);
            }
          }
        );

        logAudit(req.user.id, 'CREATE', 'PAYMENT', paymentId, { studentId, amount, receiptNumber });

        res.json({
          id: paymentId,
          receiptNumber,
          amount,
          paymentDate: new Date().toISOString()
        });
      }
    );
  });
});

app.get('/api/students/:id/payments', authenticateToken, (req, res) => {
  db.all(`SELECT * FROM payments WHERE student_id = ? ORDER BY payment_date DESC`, 
    [req.params.id], 
    (err, payments) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(payments);
    }
  );
});

// ==================== FEE STRUCTURE ROUTES ====================

app.get('/api/fee-structure', authenticateToken, (req, res) => {
  const { class: classFilter, term, academicYear } = req.query;
  let query = 'SELECT * FROM fee_structure WHERE 1=1';
  const params = [];

  if (classFilter) {
    query += ' AND class = ?';
    params.push(classFilter);
  }
  if (term) {
    query += ' AND term = ?';
    params.push(term);
  }
  if (academicYear) {
    query += ' AND academic_year = ?';
    params.push(academicYear);
  }

  db.all(query, params, (err, fees) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(fees);
  });
});

app.post('/api/fee-structure', authenticateToken, (req, res) => {
  const { class: studentClass, term, amount, description, academicYear } = req.body;
  const id = uuidv4();

  db.run(`INSERT INTO fee_structure (id, class, term, amount, description, academic_year) 
    VALUES (?, ?, ?, ?, ?, ?)`,
    [id, studentClass, term, amount, description, academicYear],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      logAudit(req.user.id, 'CREATE', 'FEE_STRUCTURE', id, { class: studentClass, term, amount });
      res.json({ id, class: studentClass, term, amount });
    }
  );
});

// ==================== REPORTS ROUTES ====================

app.get('/api/reports/summary', authenticateToken, (req, res) => {
  const { startDate, endDate } = req.query;

  db.get(`SELECT 
    COUNT(*) as total_students,
    SUM(total_fees) as total_fees_required,
    SUM(amount_paid) as total_amount_paid,
    SUM(balance) as total_outstanding_balance
    FROM students`,
    [], (err, summary) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      db.get(`SELECT COUNT(*) as total_payments, SUM(amount) as total_collected 
        FROM payments ${startDate && endDate ? 'WHERE payment_date BETWEEN ? AND ?' : ''}`,
        startDate && endDate ? [startDate, endDate] : [],
        (err, paymentSummary) => {
          if (err) {
            return res.status(500).json({ error: 'Database error' });
          }

          res.json({
            ...summary,
            total_payments: paymentSummary.total_payments || 0,
            total_collected: paymentSummary.total_collected || 0
          });
        }
      );
    }
  );
});

app.get('/api/reports/payments-by-class', authenticateToken, (req, res) => {
  db.all(`SELECT s.class, COUNT(*) as student_count, SUM(s.total_fees) as total_fees, 
    SUM(s.amount_paid) as total_paid, SUM(s.balance) as total_balance
    FROM students s
    GROUP BY s.class
    ORDER BY s.class`,
    [], (err, classData) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(classData);
    }
  );
});

app.get('/api/reports/outstanding-balances', authenticateToken, (req, res) => {
  const { limit = 50 } = req.query;

  db.all(`SELECT id, student_id, full_name, class, total_fees, amount_paid, balance, parent_name, parent_phone
    FROM students
    WHERE balance > 0
    ORDER BY balance DESC
    LIMIT ?`,
    [limit],
    (err, students) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(students);
    }
  );
});

app.get('/api/reports/daily-collections', authenticateToken, (req, res) => {
  const { startDate, endDate } = req.query;
  let query = `SELECT DATE(payment_date) as date, COUNT(*) as transaction_count, SUM(amount) as total_amount
    FROM payments`;
  const params = [];

  if (startDate && endDate) {
    query += ' WHERE payment_date BETWEEN ? AND ?';
    params.push(startDate, endDate);
  }

  query += ' GROUP BY DATE(payment_date) ORDER BY date DESC';

  db.all(query, params, (err, collections) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(collections);
  });
});

// ==================== AUDIT LOGS ROUTES ====================

app.get('/api/audit-logs', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  const { limit = 100 } = req.query;

  db.all(`SELECT a.*, u.username, u.full_name as user_name
    FROM audit_logs a
    JOIN users u ON a.user_id = u.id
    ORDER BY a.timestamp DESC
    LIMIT ?`,
    [limit],
    (err, logs) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(logs);
    }
  );
});

// ==================== DASHBOARD ROUTES ====================

app.get('/api/dashboard/stats', authenticateToken, (req, res) => {
  db.get('SELECT COUNT(*) as total_students FROM students', [], (err, result) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    const totalStudents = result.total_students;

    db.get('SELECT COUNT(*) as active_students FROM students WHERE status = "active"', [], (err, result) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      const activeStudents = result.active_students;

      db.get('SELECT COUNT(*) as total_payments, SUM(amount) as total_amount FROM payments', [], (err, result) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        const totalPayments = result.total_payments || 0;
        const totalAmount = result.total_amount || 0;

        db.get('SELECT SUM(balance) as outstanding_balance FROM students WHERE balance > 0', [], (err, result) => {
          if (err) return res.status(500).json({ error: 'Database error' });
          const outstandingBalance = result.outstanding_balance || 0;

          db.get(`SELECT COUNT(*) as today_payments, SUM(amount) as today_amount 
            FROM payments WHERE DATE(payment_date) = DATE('now')`, [], (err, result) => {
            if (err) return res.status(500).json({ error: 'Database error' });
            const todayPayments = result.today_payments || 0;
            const todayAmount = result.today_amount || 0;

            res.json({
              totalStudents,
              activeStudents,
              totalPayments,
              totalAmount,
              outstandingBalance,
              todayPayments,
              todayAmount
            });
          });
        });
      });
    });
  });
});

app.get('/api/dashboard/recent-payments', authenticateToken, (req, res) => {
  db.all(`SELECT p.*, s.student_id, s.full_name as student_name, s.class
    FROM payments p
    JOIN students s ON p.student_id = s.id
    ORDER BY p.payment_date DESC
    LIMIT 10`,
    [], (err, payments) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json(payments);
    }
  );
});

app.get('/api/dashboard/outstanding-students', authenticateToken, (req, res) => {
  db.all(`SELECT id, student_id, full_name, class, balance
    FROM students
    WHERE balance > 0
    ORDER BY balance DESC
    LIMIT 10`,
    [], (err, students) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json(students);
    }
  );
});

// Serve React app for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Default admin credentials: admin / admin123`);
  console.log(`Default bursar credentials: bursar / bursar123`);
});
