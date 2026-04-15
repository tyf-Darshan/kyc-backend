# E-KYC Full Stack Setup Guide

This guide helps you set up and run both the NestJS backend and React frontend for the E-KYC application.

## Prerequisites

- Node.js v16+ 
- npm or yarn
- PostgreSQL (or use Neon cloud database)
- Git

## Backend Setup (NestJS)

### 1. Navigate to Backend Directory
```bash
cd E-KYC\ Clone/ekycclone
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables

Create `.env` file in the `ekycclone` directory:

```
DATABASE_URL="postgresql://username:password@localhost:5432/kyc_db?sslmode=verify-full&pgbouncer=true"

MAIL_HOST=smtp.gmail.com
MAIL_PORT=465
MAIL_SECURE=true
MAIL_USER=your-email@gmail.com
MAIL_PASSWORD=your-app-password
MAIL_FROM=noreply@ekyc.com
```

**Gmail Setup:**
1. Enable 2FA on your Gmail account
2. Generate an [App Password](https://myaccount.google.com/apppasswords)
3. Use the app password in `MAIL_PASSWORD`

### 4. Setup Database

If using local PostgreSQL:
```bash
createdb kyc_db
npx prisma migrate dev
```

If using Neon:
- Go to [console.neon.tech](https://console.neon.tech)
- Create a new project and copy the connection string to `.env`
- Run migrations: `npx prisma migrate dev`

### 5. Start Backend Server
```bash
npm run start:dev
```

Backend runs on `http://localhost:3000`

---

## Frontend Setup (React)

### 1. Navigate to Frontend Directory
```bash
cd ../ekyc-frontend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Frontend Server
```bash
npm run dev
```

Frontend runs on `http://localhost:3001`

---

## Running Both Simultaneously

**Terminal 1 - Backend:**
```bash
cd "E-KYC Clone/ekycclone"
npm run start:dev
```

**Terminal 2 - Frontend:**
```bash
cd ekyc-frontend
npm run dev
```

Then open: `http://localhost:3001` in your browser

---

## User Flow

1. **Register** - Create a new account at `/register`
2. **Verify Email** - Enter the OTP sent to your email
3. **Login** - Sign in with your credentials at `/login`
4. **Email Verification in Dashboard** - Verify email again in dashboard (if not done during registration)
5. **Access Dashboard** - Once verified, access all dashboard features

---

## Testing with Postman/Curl

### Register
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "Password123"
  }'
```

### Send OTP
```bash
curl -X POST http://localhost:3000/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"email": "john@example.com"}'
```

### Verify OTP
```bash
curl -X POST http://localhost:3000/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"email": "john@example.com", "otp": "123456"}'
```

### Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "Password123"
  }'
```

---

## Troubleshooting

### Database Connection Error
- Ensure PostgreSQL is running (if local)
- Check DATABASE_URL in .env
- For Neon: Verify the database is not paused (go to console.neon.tech and resume if needed)

### Email Not Sending
- Check MAIL_USER and MAIL_PASSWORD
- Verify Gmail App Password is correct
- Enable "Less secure app access" in Gmail settings

### Frontend Not Loading
- Ensure backend is running on port 3000
- Check console for CORS errors
- Clear browser cache and reload

### Port Already in Use
```bash
# Kill process using port 3000 (backend)
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Kill process using port 3001 (frontend)
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

---

## API Endpoints Summary

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | /auth/register | Register new user |
| POST | /auth/login | Login user |
| POST | /auth/send-otp | Send/resend OTP |
| POST | /auth/verify-otp | Verify OTP |
| POST | /kyc | Create KYC record (requires email verified) |
| GET | /kyc | Get all KYC records |
| GET | /kyc/:id | Get specific KYC record |
| PATCH | /kyc/:id | Update KYC record |
| DELETE | /kyc/:id | Delete KYC record |

---

## Project Structure

```
ekyc-ecosystem/
├── ekycclone/                 # NestJS Backend
│   ├── src/
│   │   ├── auth/             # Authentication module
│   │   ├── kyc/              # KYC module
│   │   ├── database/         # Database service
│   │   └── main.ts
│   ├── prisma/               # Database schema
│   └── package.json
│
└── ekyc-frontend/            # React Frontend
    ├── src/
    │   ├── pages/            # Pages (Register, Login, Dashboard, etc.)
    │   ├── components/       # Reusable components
    │   ├── services/         # API services
    │   ├── context/          # React context (Auth)
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## Next Steps

- Implement JWT authentication
- Add user profile/settings page
- Implement KYC form with document upload
- Add email verification guards to KYC endpoints
- Deploy to production (Vercel for frontend, Railway/Heroku for backend)
