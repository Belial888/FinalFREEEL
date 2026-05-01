# PWDConnect PH Backend API

Node.js + Express + SQLite backend for PWDConnect PH application.

## 🚀 Quick Start

### Prerequisites
- Node.js (v14+)
- npm

### Installation

1. Navigate to backend folder:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm run dev
```

Server will run on `http://localhost:5000`

## 📚 API Documentation

### Authentication Endpoints

#### Register
- **POST** `/api/auth/register`
- **Body**: 
```json
{
  "fullName": "John Doe",
  "disabilityType": "Mobility",
  "contactInfo": "john@example.com",
  "username": "johndoe",
  "password": "password123",
  "confirmPassword": "password123"
}
```

#### Login
- **POST** `/api/auth/login`
- **Body**: 
```json
{
  "username": "admin",
  "password": "admin12345"
}
```
- **Response**: 
```json
{
  "success": true,
  "token": "JWT_TOKEN",
  "user": { "id", "fullName", "username", "role" }
}
```

#### Logout
- **POST** `/api/auth/logout`
- **Headers**: `Authorization: Bearer TOKEN`

#### Get Current User
- **GET** `/api/auth/me`
- **Headers**: `Authorization: Bearer TOKEN`

### Request Endpoints

#### Create Request
- **POST** `/api/requests`
- **Headers**: `Authorization: Bearer TOKEN`
- **Body**: 
```json
{
  "subject": "Mobility Assistance",
  "message": "Need help with transportation..."
}
```

#### Get My Requests
- **GET** `/api/requests/my-requests`
- **Headers**: `Authorization: Bearer TOKEN`

#### Get All Requests (Admin Only)
- **GET** `/api/requests`
- **Headers**: `Authorization: Bearer TOKEN`

#### Update Request
- **PUT** `/api/requests/:id`
- **Headers**: `Authorization: Bearer TOKEN`
- **Body**: 
```json
{
  "subject": "Updated Subject",
  "message": "Updated message..."
}
```

#### Delete Request
- **DELETE** `/api/requests/:id`
- **Headers**: `Authorization: Bearer TOKEN`

#### Update Status (Admin Only)
- **PUT** `/api/requests/:id/status`
- **Headers**: `Authorization: Bearer TOKEN`
- **Body**: 
```json
{
  "status": "Approved"
}
```

#### Get Statistics (Admin Only)
- **GET** `/api/requests/admin/statistics`
- **Headers**: `Authorization: Bearer TOKEN`

## 🗄️ Database

SQLite database located at: `pwdconnect.db`

### Tables

#### Users
```
id (TEXT, PRIMARY KEY)
fullName (TEXT)
disabilityType (TEXT)
contactInfo (TEXT)
username (TEXT, UNIQUE)
password (TEXT, HASHED)
role (TEXT: 'admin' | 'user')
createdAt (DATETIME)
```

#### Requests
```
id (TEXT, PRIMARY KEY)
userId (TEXT, FOREIGN KEY)
fullName (TEXT)
subject (TEXT)
message (TEXT)
status (TEXT: 'Pending', 'In Review', 'Approved', 'Completed', 'Rejected')
createdAt (DATETIME)
updatedAt (DATETIME)
```

## 🔒 Security

- **Password Hashing**: BCryptjs (10 salt rounds)
- **Authentication**: JWT tokens (7-day expiration)
- **CORS**: Enabled for frontend communication
- **Validation**: Input validation on all endpoints
- **Authorization**: Role-based access control

## 🛠️ Development

### Scripts
```bash
npm run dev     # Start with auto-reload (uses --watch)
npm start       # Start server
```

## 📝 Default Admin Account

```
Username: admin
Password: admin12345
```

⚠️ Change these credentials in production!

## 🚀 Deployment

Before deploying to production:

1. Change JWT_SECRET in `.env`
2. Change default admin password
3. Set NODE_ENV=production
4. Use a production database
5. Enable HTTPS
6. Configure CORS properly
7. Add rate limiting
8. Add request logging

## 📦 Dependencies

- **express**: Web framework
- **sqlite3**: Database
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT authentication
- **cors**: Cross-origin support
- **dotenv**: Environment variables

## 🐛 Troubleshooting

### Port already in use
```bash
# Change PORT in .env or use different port
PORT=5001 npm run dev
```

### Database locked
```bash
# Remove database file and restart (data will be reset)
rm pwdconnect.db
npm run dev
```

### JWT errors
- Make sure token is included in Authorization header
- Token format: `Bearer TOKEN`
- Check token expiration (7 days)

## 📧 Support

For issues, check console logs and ensure:
- Backend is running on correct port
- Frontend API_URL matches backend URL
- Database file has write permissions
