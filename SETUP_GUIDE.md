# PWDConnect PH - Full Stack Setup Guide

This is a full-stack application with React frontend and Node.js + Express + SQLite backend.

## 📁 Project Structure

```
pwdconnectph/
├── src/                          # React frontend
│   ├── components/               # Reusable UI components
│   ├── pages/                    # Page components
│   ├── services/                 # API and business logic services
│   ├── context/                  # React Context (AuthContext)
│   ├── App.jsx                   # Main app component
│   └── main.jsx                  # App entry point
├── backend/                      # Node.js + Express server
│   ├── config/                   # Database configuration
│   ├── controllers/              # Route handlers
│   ├── routes/                   # API routes
│   ├── middleware/               # Express middleware
│   ├── server.js                 # Express app setup
│   ├── package.json              # Backend dependencies
│   └── .env                      # Backend configuration
├── .env.local                    # Frontend API configuration
├── package.json                  # Frontend dependencies
└── vite.config.js                # Vite configuration
```

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v14+)
- **npm** or **yarn**

### 1. Install Frontend Dependencies

```bash
npm install
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
cd ..
```

### 3. Start the Backend Server

```bash
cd backend
npm run dev
```

Backend will run on: `http://localhost:5000`

**Output should show:**
```
✅ Connected to SQLite database
✅ Default admin user created
✅ Server running on http://localhost:5000
```

### 4. Start the Frontend (in a new terminal)

```bash
npm run dev
```

Frontend will run on: `http://localhost:5173`

## 🔑 Default Admin Account

- **Username:** `admin`
- **Password:** `admin12345`

⚠️ Change these credentials before deploying to production!

## 📊 Architecture

### Data Flow

```
Frontend Components
       ↓
  React Hooks/State
       ↓
   Services Layer (APIService, AuthService, RequestService)
       ↓
  HTTP Requests (Fetch API)
       ↓
Express Routes + Controllers
       ↓
  SQLite Database (pwdconnect.db)
```

### Authentication Flow

1. User enters credentials in Login page
2. Frontend sends POST request to `/api/auth/login`
3. Backend verifies credentials and returns JWT token
4. Frontend stores token in localStorage
5. Frontend includes token in `Authorization: Bearer TOKEN` header
6. Backend verifies token on protected routes
7. Protected routes require `verifyToken` middleware

### Data Persistence

- **Users:** Stored in SQLite users table
- **Requests:** Stored in SQLite requests table
- **JWT Token:** Stored in browser localStorage
- **Current User:** Stored in browser localStorage (convenience)

## 🔒 Security Features

- ✅ **Password Hashing:** BCryptjs (10 salt rounds)
- ✅ **JWT Authentication:** 7-day expiration
- ✅ **Role-Based Access:** Admin vs User routes
- ✅ **CORS:** Frontend-backend communication enabled
- ✅ **Input Validation:** Server-side validation on all endpoints

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Sign in
- `POST /api/auth/logout` - Sign out
- `GET /api/auth/me` - Get current user (protected)

### Requests
- `POST /api/requests` - Create request (protected)
- `GET /api/requests/my-requests` - Get user's requests (protected)
- `GET /api/requests` - Get all requests (admin only)
- `PUT /api/requests/:id` - Update request (protected, owner only)
- `DELETE /api/requests/:id` - Delete request (protected, owner only)
- `PUT /api/requests/:id/status` - Update status (admin only)
- `GET /api/requests/admin/statistics` - Get statistics (admin only)

## 🗄️ Database Schema

### Users Table
```sql
id (TEXT, PRIMARY KEY)
fullName (TEXT)
disabilityType (TEXT)
contactInfo (TEXT)
username (TEXT, UNIQUE)
password (TEXT, HASHED)
role (TEXT: 'admin' or 'user')
createdAt (DATETIME)
```

### Requests Table
```sql
id (TEXT, PRIMARY KEY)
userId (TEXT, FOREIGN KEY)
fullName (TEXT)
subject (TEXT)
message (TEXT)
status (TEXT: 'Pending', 'In Review', 'Approved', 'Completed', 'Rejected')
createdAt (DATETIME)
updatedAt (DATETIME)
```

## 🛠️ Development Commands

### Frontend

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Backend

```bash
# Start with auto-reload
npm run dev

# Start production server
npm start
```

## 🐛 Troubleshooting

### Backend fails to start
- Ensure port 5000 is available
- Check `.env` file exists in backend folder
- Clear `pwdconnect.db` and restart if database is corrupted

### Frontend can't connect to backend
- Verify backend is running on port 5000
- Check `.env.local` has correct `VITE_API_URL`
- Check browser console for CORS errors

### Login doesn't work
- Verify default admin user was created
- Check JWT_SECRET in backend `.env`
- Clear localStorage and try again

### Database locked error
```bash
rm backend/pwdconnect.db
npm run dev  # Database will be recreated
```

## 📦 Dependencies

### Frontend
- React 19.2.4
- React Router 7.14.1
- Vite (build tool)
- BCryptjs (frontend validation)

### Backend
- Express 4.18.2
- SQLite3 5.1.6
- BCryptjs 2.4.3
- JSONWebToken 9.0.0
- CORS 2.8.5
- Dotenv 16.0.3

## 🚀 Deployment Checklist

Before deploying to production:

- [ ] Change admin password
- [ ] Update JWT_SECRET in `.env`
- [ ] Set NODE_ENV=production
- [ ] Configure CORS for your domain
- [ ] Use HTTPS
- [ ] Add rate limiting
- [ ] Add request logging
- [ ] Backup database regularly
- [ ] Set up error monitoring

## 📚 File Documentation

- [Backend README](./backend/README.md) - Backend-specific documentation
- [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md) - System architecture details

## 💡 Key Concepts

### Services Layer
- **AuthService:** Handles authentication logic and API calls
- **RequestService:** Manages request CRUD operations
- **APIService:** Generic HTTP client with token management

### Context API
- **AuthContext:** Global authentication state and methods
- **useAuth:** Custom hook for accessing auth context

### Protected Routes
- Components wrapped with `<ProtectedRoute>` require authentication
- Only authenticated users with appropriate role can access

## 🎯 Features

✅ User registration and authentication
✅ Request creation and management
✅ Admin dashboard with statistics
✅ Role-based access control
✅ Real-time updates
✅ Professional UI with animations
✅ Toast notifications
✅ Confirmation dialogs
✅ Responsive design

## 📧 Support

For issues or questions, review:
1. Console logs in browser DevTools
2. Backend terminal output
3. Database file status
4. Network requests in DevTools

---

**Last Updated:** April 18, 2026
**Version:** 1.0.0
