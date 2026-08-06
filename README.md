# Budgeting Tracker - Mobile App

A modern, responsive budgeting application built with React (frontend) and Node.js/Express (backend). Track your monthly expenses and manage your finances efficiently.

## 📁 Project Structure

```
BudgetingTracker/
├── frontend/                 # React frontend with Vite
│   ├── src/
│   │   ├── App.jsx          # Main React component
│   │   ├── App.css          # Styling
│   │   └── main.jsx         # Entry point
│   ├── index.html           # HTML template
│   ├── vite.config.js       # Vite configuration
│   ├── package.json         # Frontend dependencies
│   └── .env                 # Environment variables
│
├── backend/                 # Node.js/Express backend
│   ├── src/
│   │   └── server.js        # Express server
│   ├── package.json         # Backend dependencies
│   └── .env                 # Environment variables
│
├── package.json             # Root package.json (workspaces)
└── README.md                # This file
```

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v14 or higher)
- **npm** or **yarn**

### Installation & Setup

#### 1. Install Dependencies

From the root directory, install all dependencies for both frontend and backend:

```bash
# Navigate to the project root
cd /Users/aidenalfaro/Desktop/my-portfolio/BudgetingTracker

# Install all dependencies (frontend, backend, and root)
npm install
```

Or if you prefer to install separately:

```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend
npm install
```

#### 2. Configure Environment Variables

Both `.env` files are already created, but you can customize them if needed:

**Frontend** (`frontend/.env`):
```
VITE_API_URL=http://localhost:5000
```

**Backend** (`backend/.env`):
```
PORT=5000
NODE_ENV=development
```

### Running the Application

#### Option 1: Run Both Frontend and Backend Simultaneously (from root)

```bash
npm run dev
```

This will start both the frontend and backend servers concurrently.

#### Option 2: Run Separately

**Terminal 1 - Frontend (Vite dev server on port 5173):**
```bash
npm run dev:frontend
# or
cd frontend && npm run dev
```

**Terminal 2 - Backend (Express server on port 5000):**
```bash
npm run dev:backend
# or
cd backend && npm run dev
```

#### Option 3: Individual Server Commands

**Frontend:**
```bash
cd frontend
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

**Backend:**
```bash
cd backend
npm run dev      # Start with watch mode
npm start        # Start without watch mode
```

## 📱 Features

- ✅ Set monthly budget
- ✅ Add and track expenses
- ✅ View total expenses and remaining budget
- ✅ Delete expenses
- ✅ Real-time balance calculation
- ✅ Responsive mobile-friendly design
- ✅ Beautiful gradient UI

## 🌐 API Endpoints

The backend provides the following RESTful API endpoints:

### Budgets
- `GET /budgets` - Get all budgets
- `POST /budgets` - Create a new budget
  - Body: `{ "name": "string", "amount": number }`

### Expenses
- `GET /expenses` - Get all expenses
- `POST /expenses` - Create a new expense
  - Body: `{ "name": "string", "amount": number, "budgetId": number }`
- `DELETE /expenses/:id` - Delete an expense

### Health Check
- `GET /health` - Check if server is running

## 🛠️ Technology Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **CSS3** - Styling with mobile-first responsive design

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management

## 🎨 Styling

The app features:
- Gradient purple theme
- Mobile-responsive design
- Smooth transitions and animations
- Accessible color contrast
- Touch-friendly buttons and inputs

## 📦 Build for Production

### Frontend
```bash
cd frontend
npm run build
# Output: dist/ folder with optimized files
```

### Backend
For production, set `NODE_ENV=production` in the `.env` file.

## 🔄 Next Steps for Development

1. **Database Integration**: Replace in-memory storage with MongoDB, PostgreSQL, or your preferred database
2. **Authentication**: Add user login/signup functionality
3. **Data Persistence**: Store user data across sessions
4. **Categories**: Add expense categories for better organization
5. **Analytics**: Add charts and graphs for expense visualization
6. **Testing**: Add unit and integration tests
7. **Deployment**: Deploy to services like Vercel (frontend) and Heroku/Railway (backend)

## 🐛 Troubleshooting

### Port Already in Use
If port 5000 or 5173 is already in use, you can change them:

**Frontend**: Edit `frontend/vite.config.js` and change the `port` value
**Backend**: Edit `backend/.env` and change the `PORT` value

### Dependencies Not Installing
```bash
# Clear npm cache
npm cache clean --force

# Remove node_modules and lock files
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

### Backend Not Connecting
Make sure the backend server is running on port 5000 and check:
- Network tab in browser dev tools
- Backend console for errors
- CORS configuration in `backend/src/server.js`

## 📝 License

This project is open source and available under the MIT License.

## 👨‍💻 Support

For help or issues, check:
1. Console for error messages
2. Backend server logs
3. Browser DevTools Network tab
4. Verify all services are running on correct ports

---

**Happy budgeting! 💰**
