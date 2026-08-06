import dotenv from 'dotenv'
import express from 'express'
import cors from 'cors'
import './database.js' // Initialize database connection
import expenseRoutes from './routes/expenses.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors({
  origin:[
    "http://localhost:5173",
    "http://192.168.68.53:5173"
  ],
  methods:[
    "GET",
    "POST",
    "PUT",
    "DELETE",
    "OPTIONS"
  ],
  allowedHeaders:[
    "Content-Type"
  ]
}))

app.options("*", cors())
app.use(express.json())

// Routes
app.use('/api', expenseRoutes)

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'Server is running' })
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ error: 'Internal server error' })
})

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`)
  console.log(`📱 Accessible on network at: http://192.168.68.53:${PORT}`)
})
