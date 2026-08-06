import pg from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const { Pool } = pg

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'BudgetTrackerDB',
  port: process.env.DB_PORT || 5432,
  max: 10,
  idleTimeoutMillis: 30000
})


// Test connection
pool.connect()
  .then(client => {
    console.log('✅ Connected to PostgreSQL database successfully')
    client.release()
  })
  .catch(err => {
    console.error('❌ PostgreSQL connection error:', err.message)
  })


export default pool