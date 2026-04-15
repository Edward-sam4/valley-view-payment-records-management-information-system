# Valley View Payment Record Management Information System (VVPRIMS)

A comprehensive Payment Record Management Information System for Valley View Secondary School in Uganda.

## Features

### Core Functionality
- **Student Management**: Add, edit, delete, and search student records
- **Payment Recording**: Record fee payments with automatic receipt generation
- **Balance Calculation**: Automatic calculation of outstanding balances
- **Financial Reports**: Comprehensive reports including:
  - Summary statistics
  - Payments by class
  - Outstanding balances
  - Daily collections
- **Receipt Generation**: Print receipts for all transactions
- **User Authentication**: Secure login with role-based access control
- **Audit Logging**: Track all system activities
- **Data Export**: Export reports to CSV format

### System Capabilities
- Real-time payment tracking
- Automatic balance updates
- Search and filter functionality
- Responsive dashboard with key metrics
- Multi-user support (Admin, Bursar roles)
- Secure data storage with SQLite database

## Installation Requirements

### Option 1: Full Node.js Application (Recommended)

#### Prerequisites
- Node.js (v14 or higher)
- npm (comes with Node.js)

#### Installation Steps

1. **Install Node.js**
   - Download from: https://nodejs.org/
   - Download the LTS version for Windows
   - Run the installer and follow the prompts
   - Restart your computer after installation

2. **Verify Installation**
   Open Command Prompt or PowerShell and run:
   ```bash
   node --version
   npm --version
   ```

3. **Install Backend Dependencies**
   ```bash
   cd "c:\Users\Student\payment records"
   npm install
   ```

4. **Install Frontend Dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

5. **Build the Frontend**
   ```bash
   cd client
   npm run build
   cd ..
   ```

6. **Start the Server**
   ```bash
   npm start
   ```

7. **Access the Application**
   - Open your browser and go to: http://localhost:5000
   - Login with default credentials:
     - Admin: username `admin`, password `admin123`
     - Bursar: username `bursar`, password `bursar123`

### Option 2: Standalone HTML Version (No Node.js Required)

If Node.js is not available, use the standalone HTML version:

1. Open `standalone-version.html` in any web browser
2. The system will use browser localStorage for data persistence
3. All features are available except multi-user support

## System Architecture

### Backend (Node.js/Express)
- RESTful API with Express.js
- SQLite database for data storage
- JWT authentication
- Automatic balance calculation
- Audit logging

### Frontend (React)
- Modern React application
- Responsive design
- Real-time data updates
- Receipt printing functionality
- CSV export capabilities

### Database Schema

**Users Table**
- User authentication and role management
- Support for Admin and Bursar roles

**Students Table**
- Student information
- Fee structure
- Payment tracking
- Balance calculation

**Payments Table**
- Transaction records
- Receipt generation
- Payment history

**Fee Structure Table**
- Class-wise fee definitions
- Term and academic year support

**Audit Logs Table**
- System activity tracking
- User action logging

## Default Credentials

### Admin Account
- Username: `admin`
- Password: `admin123`
- Role: Full system access

### Bursar Account
- Username: `bursar`
- Password: `bursar123`
- Role: Payment recording and student management

## Usage Guide

### 1. Dashboard
- View overall system statistics
- Recent payments overview
- Outstanding balances summary
- Today's collection totals

### 2. Student Management
- Add new students with fee information
- Edit student details
- Delete student records
- Search and filter students
- View payment history

### 3. Payment Recording
- Select student from dropdown
- Enter payment amount
- Choose payment method (Cash, Bank Transfer, Mobile Money, Cheque)
- Specify term and academic year
- Auto-generate receipt number
- Print receipt immediately

### 4. Reports
- **Summary**: Overall financial statistics
- **By Class**: Payment breakdown per class
- **Outstanding**: List of students with balances
- **Daily**: Daily collection trends
- Export all reports to CSV

## Security Features

- Password encryption with bcrypt
- JWT token authentication
- Role-based access control
- Audit trail for all actions
- Secure API endpoints

## Data Backup

The SQLite database file (`valley_view.db`) is created automatically in the project root. To backup:

1. Stop the server
2. Copy `valley_view.db` to a safe location
3. To restore, replace the database file and restart the server

## Troubleshooting

### Port Already in Use
If port 5000 is in use, modify the PORT in `server.js`:
```javascript
const PORT = process.env.PORT || 5001; // Change to available port
```

### Database Locked
If you get database errors:
1. Stop the server
2. Delete `valley_view.db` and `valley_view.db-shm`, `valley_view.db-wal` files
3. Restart the server (database will be recreated)

### Login Issues
If you can't login:
1. Delete the database files
2. Restart the server
3. Use default credentials

## System Requirements

### Minimum Requirements
- 2GB RAM
- 500MB free disk space
- Windows 7 or later (or any modern OS)
- Modern web browser (Chrome, Firefox, Edge, Safari)

### Recommended Requirements
- 4GB RAM
- 1GB free disk space
- Windows 10 or later
- Latest version of Chrome or Edge

## Support

For issues or questions:
- Check the troubleshooting section
- Review the code comments
- Verify Node.js and npm installation

## License

This system is developed for Valley View Secondary School, Uganda.
© 2026 Edward Sam Esbon
