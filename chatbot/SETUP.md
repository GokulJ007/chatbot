# Authentication System Setup Guide

## Backend Setup (FastAPI)

### 1. Install Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 2. Configure Environment
The `.env` file is already created. Update it with your own SECRET_KEY:
```
SECRET_KEY=your-secret-key-here-change-in-production
```

### 3. Run Backend
```bash
uvicorn main:app --reload
```
Backend will run on `http://localhost:8000`

### 4. Test Endpoints
- **Login**: `POST http://localhost:8000/login`
- **Get Current User**: `GET http://localhost:8000/me`
- **Chat**: `GET http://localhost:8000/chat`
- **Admin Users**: `GET http://localhost:8000/admin/users`
- **Logout**: `POST http://localhost:8000/logout`

**Demo Credentials:**
- Admin: `gokul` / `gokul123`
- User: `john` / `john123`

## Frontend Setup (React + Vite)

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
Frontend will run on `http://localhost:5173`

## Project Structure

```
chatbot/
├── backend/
│   ├── main.py              # FastAPI app with routes
│   ├── auth.py              # JWT and dependency functions
│   ├── roles.py             # Role enum and hierarchy
│   ├── .env                 # Environment variables
│   └── requirements.txt      # Python dependencies
└── frontend/src/
    ├── context/
    │   └── AuthContext.jsx  # Auth provider and hook
    ├── components/
    │   ├── Navbar.jsx       # Navigation bar
    │   ├── Navbar.css
    │   └── ProtectedRoute.jsx # Route protection component
    ├── pages/
    │   ├── LoginPage.jsx
    │   ├── LoginPage.css
    │   ├── ChatPage.jsx
    │   ├── ChatPage.css
    │   ├── AdminPage.jsx
    │   ├── AdminPage.css
    │   ├── UnauthorizedPage.jsx
    │   └── UnauthorizedPage.css
    └── App.jsx              # Main app with routing
```

## Key Features

### Backend (FastAPI)
- **OAuth2PasswordRequestForm**: Standardized login form handling
- **JWT Tokens**: HS256 algorithm with 30-minute expiry
- **HttpOnly Cookies**: Secure token storage (development mode)
- **Role-Based Access Control**: ADMIN, USER, GUEST roles
- **CORS**: Allows requests from `http://localhost:5173`
- **Hardcoded Users**: Two demo users (gokul=admin, john=user)

### Frontend (React)
- **AuthContext**: Manages auth state and provides login/logout
- **useAuth Hook**: Custom hook for accessing auth context
- **ProtectedRoute**: Component-level route protection
- **Role-Based UI**: Conditional navbar rendering based on role
- **Cookie-Based Auth**: Token lives only in HttpOnly cookies
- **Credential Passing**: All fetch calls include `credentials: "include"`

## How It Works

1. **User Login**: 
   - User enters credentials on LoginPage
   - Form data sent as `application/x-www-form-urlencoded`
   - Server verifies credentials and creates JWT
   - JWT stored in HttpOnly cookie (secure, httponly, samesite="lax")
   - Frontend fetches `/me` to get user data

2. **Protected Routes**:
   - ProtectedRoute checks if user is authenticated
   - Shows loading spinner while checking auth state
   - Redirects to login if unauthenticated
   - Redirects to unauthorized if role doesn't match

3. **Token Rehydration**:
   - On app load, AuthContext calls `/me` with credentials
   - If cookie exists and is valid, user state is restored
   - Allows page refreshes without losing auth state

4. **Logout**:
   - Calls `/logout` endpoint
   - Server deletes the cookie
   - Frontend clears user state
   - Redirects to login page

## Security Notes

- Tokens are stored only in HttpOnly cookies (not accessible to JavaScript)
- Cookies are Secure=False in development (set to True in production)
- Cookies have SameSite="lax" protection
- 30-minute expiry on tokens
- Role-based access control enforced on backend
- CORS restricted to localhost:5173

## Next Steps

1. Start backend: `uvicorn main:app --reload`
2. In another terminal, start frontend: `npm run dev`
3. Visit `http://localhost:5173`
4. Login with demo credentials
5. Explore protected routes and admin panel
