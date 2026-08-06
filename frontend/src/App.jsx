import { useState, useMemo, useEffect } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL

function App() {
  const now = new Date()
  const currentMonth = now.toLocaleDateString('en-US', { month: 'long' })
  const currentYear = now.getFullYear()
  const [budget, setBudget] = useState(0)
  const [expenses, setExpenses] = useState([])
  const [expenseName, setExpenseName] = useState('')
  const [expenseAmount, setExpenseAmount] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [currentView, setCurrentView] = useState('dashboard')
  const [showScheduleModal, setShowScheduleModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingExpenseId, setEditingExpenseId] = useState(null)
  const [scheduledName, setScheduledName] = useState('')
  const [scheduledAmount, setScheduledAmount] = useState('')
  const [scheduledFrequency, setScheduledFrequency] = useState('biweekly')
  const [showMonthlyTable, setShowMonthlyTable] = useState(false)
  const [editingExpenseType, setEditingExpenseType] = useState('')

  useEffect(() => {

    console.log("🌐 Backend URL:", API_URL)

    fetch(`${API_URL}/health`)
      .then(response => response.json())
      .then(data => {
        console.log("✅ Backend connection successful:", data)
        loadExpenses()
        loadBudget()
      })
      .catch(error => {
        console.error("❌ Backend connection failed:", error)
      })

  }, [])

  // Helper: Get biweek period (1 for days 1-15, 2 for days 16-31)
  const getBiweekPeriod = (date) => {
    const d = new Date(date)
    const day = d.getDate()
    return day <= 15 ? 1 : 2
  }

  // Helper: Get month name from date
  const getMonthKey = (date) => {
    const d = new Date(date)
    return d.toLocaleDateString('en-US', { month: 'long' })
  }

  // Helper: Get year from date
  const getYear = (date) => {
    const d = new Date(date)
    return d.getFullYear()
  }

  // Helper: Get biweek date range string
  const getBiweekDateRange = (month, period) => {
    const monthIndex = new Date(`${month} 1`).getMonth()
    return period === 1 ? `${month} 1-15` : `${month} 16-${getLastDayOfMonth(monthIndex)}`
  }

  // Helper: Get last day of month
  const getLastDayOfMonth = (monthIndex) => {
    return new Date(currentYear, monthIndex + 1, 0).getDate()
  }

  const loadBudget = async()=>{
    try{

      const response = await fetch(
        `${API_URL}/api/budget/${currentMonth}/${currentYear}`
      )


      const data = await response.json()


      setBudget(
        Number(data.monthly_budget || 0)
      )


    }catch(error){

      console.error(
        "Loading budget failed:",
        error
      )

    }

  }

  const addExpense = async () => {

    if (expenseName && expenseAmount) {

      const now = new Date()

      const expenseData = {
        name: expenseName,
        amount: parseFloat(expenseAmount),
        type: "one-time",
        frequency: null,
        date: now
      }


      console.log("📤 FRONTEND SENDING TO BACKEND:")
      console.log(expenseData)

      console.log(
        "🌐 API REQUEST:",
        `${API_URL}/api/expenses`
      )


      try {

        const response = await fetch(
          `${API_URL}/api/expenses`,
          {
            method: "POST",
            headers:{
              "Content-Type":"application/json"
            },
            body: JSON.stringify(expenseData)
          }
        )


        console.log(
          "📡 BACKEND STATUS:",
          response.status
        )


        const data = await response.json()


        console.log(
          "📥 BACKEND RESPONSE:",
          data
        )


        if(response.ok){

          setExpenses([
            ...expenses,
            {
              id:data.ids[0],
              name:expenseName,
              amount:parseFloat(expenseAmount),
              date:now,
              type:"one-time",
              month:getMonthKey(now),
              year:getYear(now),
              biweekPeriod:getBiweekPeriod(now)
            }
          ])


          console.log(
            "✅ Expense saved successfully"
          )

        }


      } catch(error){

        console.error(
          "❌ FRONTEND ERROR:",
          error
        )

      }


      setExpenseName('')
      setExpenseAmount('')

    }

  }

  const loadExpenses = async () => {

    try {

      const response = await fetch(
        `${API_URL}/api/expenses/${currentMonth}/${currentYear}`
      )

      const data = await response.json()

      const formattedExpenses = data.map(exp => ({
        id: exp.id,
        name: exp.name,
        amount: Number(exp.amount),
        type: exp.type,
        date: exp.date,
        month: exp.month,
        year: exp.year,
        biweekPeriod: exp.biweekPeriod
      }))

      setExpenses(formattedExpenses)

      console.log("📥 Expenses loaded:", formattedExpenses)


    } catch(error){

      console.error(
        "❌ Loading expenses failed:",
        error
      )

    }

  }

  const saveBudget = async()=>{
    try{

      const response = await fetch(
        `${API_URL}/api/budget`,
        {
          method:"POST",
          headers:{
            "Content-Type":"application/json"
          },
          body:JSON.stringify({
            month:currentMonth,
            year:currentYear,
            budget:budget
          })
        }
      )


      const data = await response.json()

      console.log(
        "Budget saved:",
        data
      )


    }catch(error){

      console.error(
        "Budget save failed:",
        error
      )

    }

  }

  const addScheduledExpense = async () => {
    if (!scheduledName || !scheduledAmount)
      return


    const response = await fetch(
      `${API_URL}/api/expenses`,
      {
        method:"POST",
        headers:{
          "Content-Type":"application/json"
        },
        body:JSON.stringify({
          name:scheduledName,
          amount:Number(scheduledAmount),
          type:scheduledFrequency,
          frequency:scheduledFrequency,
          date:new Date()
        })
      }
    )


    const data = await response.json()

    console.log(data)


    loadExpenses()


    setScheduledName('')
    setScheduledAmount('')
    setScheduledFrequency('biweekly')
    setShowScheduleModal(false)

  }

  const deleteExpense = async (id) => {

    try {

      const response = await fetch(
        `${API_URL}/api/expenses/${id}`,
        {
          method:"DELETE"
        }
      )


      const data = await response.json()

      console.log("🗑 Delete response:", data)


      if(response.ok){

        setExpenses(
          expenses.filter(
            expense => expense.id !== id
          )
        )

      }


    } catch(error){

      console.error(
        "❌ Delete failed:",
        error
      )

    }

  }

  const openEditModal = (expense) => {
    setEditingExpenseId(expense.id)
    setExpenseName(expense.name)
    setExpenseAmount(expense.amount.toString())
    setEditingExpenseType(expense.type)
    setShowEditModal(true)
  }

  const saveEdit = async () => {
    try {

      const response = await fetch(
        `${API_URL}/api/expenses/${editingExpenseId}`,
        {
          method:"PUT",
          headers:{
            "Content-Type":"application/json"
          },
          body:JSON.stringify({
            name:expenseName,
            amount:parseFloat(expenseAmount),
            type:editingExpenseType
          })
        }
      )


      const data = await response.json()

      console.log("✏️ Update response:", data)


      if(response.ok){

        setExpenses(
          expenses.map(exp =>
            exp.id === editingExpenseId
            ?
            {
              ...exp,
              name:expenseName,
              amount:parseFloat(expenseAmount),
              type:editingExpenseType
            }
            :
            exp
          )
        )

      }


    }catch(error){

      console.error(
        "❌ Update failed:",
        error
      )

    }


    setShowEditModal(false)
    setEditingExpenseId(null)
    setExpenseName('')
    setExpenseAmount('')
    setEditingExpenseType('')

  }

  const handleNavClick = (view) => {
    setCurrentView(view)
    setSidebarOpen(false)
  }

  // Calculate total with recurring multiplier
  const calculateTotalWithRecurring = (expenseList) => {
    return expenseList.reduce((sum, expense) => {
      return sum + expense.amount
    }, 0)
  }

  // Group expenses by current month
  const currentMonthExpenses = expenses.filter(exp => 
    exp.month === currentMonth && exp.year === currentYear
  )

  // Separate by biweekly period
  const period1Expenses = currentMonthExpenses.filter(exp => exp.biweekPeriod === 1)
  const period2Expenses = currentMonthExpenses.filter(exp => exp.biweekPeriod === 2)

  // Calculate totals
  const period1Total = period1Expenses.reduce((sum, exp) => sum + exp.amount, 0)
  const period2Total = period2Expenses.reduce((sum, exp) => sum + exp.amount, 0)
  const monthlyTotalWithRecurring = calculateTotalWithRecurring(currentMonthExpenses)
  const biweeklyBudget = budget / 2
  const period1Remaining = biweeklyBudget - period1Total
  const monthlyRemaining = budget - monthlyTotalWithRecurring

  // Format number with commas every 3 digits
  const formatNumber = (num) => {
    return num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  }


  return (
    <div className="app-container">
      {/* Sidebar */}
      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h2>Menu</h2>
          <button className="close-btn" onClick={() => setSidebarOpen(false)}>✕</button>
        </div>
        <nav className="sidebar-nav">
          <button 
            className={`nav-button ${currentView === 'dashboard' ? 'active' : ''}`}
            onClick={() => handleNavClick('dashboard')}
          >
            💰 Dashboard
          </button>
          <button 
            className={`nav-button ${currentView === 'history' ? 'active' : ''}`}
            onClick={() => handleNavClick('history')}
          >
            📋 History
          </button>
        </nav>
      </div>

      {/* Overlay */}
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>}

      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="modal-overlay" onClick={() => setShowScheduleModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Schedule Expense</h2>
              <button className="modal-close" onClick={() => setShowScheduleModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Expense Name</label>
                <input
                  type="text"
                  placeholder="e.g., Rent"
                  value={scheduledName}
                  onChange={(e) => setScheduledName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Amount (₡)</label>
                <input
                  type="number"
                  placeholder="Amount"
                  value={scheduledAmount}
                  onChange={(e) => setScheduledAmount(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Frequency</label>
                <select value={scheduledFrequency} onChange={(e) => setScheduledFrequency(e.target.value)}>
                  <option value="monthly">Monthly</option>
                  <option value="biweekly">Biweekly</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setShowScheduleModal(false)}>Cancel</button>
              <button className="btn-add" onClick={addScheduledExpense}>Add Schedule</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Expense</h2>
              <button className="modal-close" onClick={() => setShowEditModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Expense Name</label>
                <input
                  type="text"
                  placeholder="e.g., Groceries"
                  value={expenseName}
                  onChange={(e) => setExpenseName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Amount (₡)</label>
                <input
                  type="number"
                  placeholder="Amount"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select value={editingExpenseType} onChange={(e) => setEditingExpenseType(e.target.value)}>
                  <option value="one-time">One-time</option>
                  <option value="monthly">Monthly</option>
                  <option value="biweekly">Biweekly</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setShowEditModal(false)}>Cancel</button>
              <button className="btn-add" onClick={saveEdit}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      <div className="container">
        <header className="header">
          <button className="menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
            ☰
          </button>
          <h1>💰 Budget Tracker</h1>
          <div style={{ width: '40px' }}></div>
        </header>

        <main className="main-content">
          {currentView === 'dashboard' ? (
            <>
              {/* BIWEEKLY BALANCE AT TOP */}
              <section className="remaining-card">
                <p className="remaining-label">Biweekly Balance Remaining</p>
                <p className="remaining-value" style={{ color: period1Remaining >= 0 ? '#51cf66' : '#ff6b6b' }}>
                  ₡{formatNumber(period1Remaining)}
                </p>
                <p className="monthly-remaining-label">Monthly Total Remaining</p>
                <p className="monthly-remaining-value">₡{formatNumber(monthlyRemaining)}</p>
              </section>

              {/* BIWEEKLY EXPENSES TABLE - ALWAYS VISIBLE */}
              <section className="expenses-section">
                <h2>{getBiweekDateRange(currentMonth, 1)} Expenses</h2>
                {period1Expenses.length === 0 ? (
                  <p className="empty-state">No expenses for this period yet.</p>
                ) : (
                  <>
                    <div className="table-wrapper">
                      <table className="expenses-table">
                        <thead>
                          <tr>
                            <th>Description</th>
                            <th>Amount</th>
                            <th>Date</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {period1Expenses.map(expense => (
                            <tr 
                              key={expense.id} 
                              className="expense-row"
                              onDoubleClick={() => openEditModal(expense)}
                              title="Double-click to edit"
                            >
                              <td>{expense.name}</td>
                              <td className="amount-cell">₡{formatNumber(expense.amount)}</td>
                              <td className="date-cell">{new Date(expense.date).toLocaleDateString()}</td>
                              <td className="action-cell">
                                <button 
                                  onClick={() => deleteExpense(expense.id)} 
                                  className="btn-delete-icon"
                                  title="Delete expense"
                                >
                                  🗑️
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="table-total">
                      <span>Total Used:</span>
                      <span className="total-amount">₡{formatNumber(period1Total)}</span>
                    </div>
                  </>
                )}
              </section>

              {/* SECOND BIWEEKLY PERIOD */}
              <section className="expenses-section">
                <h2>{getBiweekDateRange(currentMonth, 2)} Expenses</h2>
                {period2Expenses.length === 0 ? (
                  <p className="empty-state">No expenses for this period yet.</p>
                ) : (
                  <>
                    <div className="table-wrapper">
                      <table className="expenses-table">
                        <thead>
                          <tr>
                            <th>Description</th>
                            <th>Amount</th>
                            <th>Date</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {period2Expenses.map(expense => (
                            <tr 
                              key={expense.id} 
                              className="expense-row"
                              onDoubleClick={() => openEditModal(expense)}
                              title="Double-click to edit"
                            >
                              <td>{expense.name}</td>
                              <td className="amount-cell">₡{formatNumber(expense.amount)}</td>
                              <td className="date-cell">{new Date(expense.date).toLocaleDateString()}</td>
                              <td className="action-cell">
                                <button 
                                  onClick={() => deleteExpense(expense.id)} 
                                  className="btn-delete-icon"
                                  title="Delete expense"
                                >
                                  🗑️
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="table-total">
                      <span>Total Used:</span>
                      <span className="total-amount">₡{formatNumber(period2Total)}</span>
                    </div>
                  </>
                )}
              </section>

              {/* ADD EXPENSE FORM */}
              <section className="add-expense">
                <h2>Add Expense</h2>
                <div className="input-group">
                  <input
                    type="text"
                    placeholder="Expense name (e.g., Groceries)"
                    value={expenseName}
                    onChange={(e) => setExpenseName(e.target.value)}
                  />
                  <input
                    type="number"
                    placeholder="Amount"
                    value={expenseAmount}
                    onChange={(e) => setExpenseAmount(e.target.value)}
                  />
                  <button onClick={addExpense} className="btn-add">Add</button>
                </div>
              </section>

              {/* SCHEDULED EXPENSES BUTTON */}
              <section className="scheduled-button-section">
                <button className="btn-schedule" onClick={() => setShowScheduleModal(true)}>
                  + Schedule Recurring Expense
                </button>
              </section>

              {/* MONTHLY BUDGET TABLE TOGGLE */}
              <section className="monthly-table-section">
                <button 
                  className="btn-monthly-toggle"
                  onClick={() => setShowMonthlyTable(!showMonthlyTable)}
                >
                  {showMonthlyTable ? '▼' : '▶'} Monthly Budget Table
                </button>
                
                {showMonthlyTable && (
                  <div className="monthly-table-content">
                    <h3>Monthly Summary</h3>
                    <div className="monthly-summary-stats">
                      <div className="stat-item">
                        <span className="stat-label">Total Budget:</span>
                        <span className="stat-value">₡{formatNumber(budget)}</span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-label">Total Expenses:</span>
                        <span className="stat-value">₡{formatNumber(monthlyTotalWithRecurring)}</span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-label">Monthly Remaining:</span>
                        <span className="stat-value" style={{ color: monthlyRemaining >= 0 ? '#51cf66' : '#ff6b6b' }}>
                          ₡{formatNumber(monthlyRemaining)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </section>

              {/* SET BUDGET AT BOTTOM */}
              <section className="budget-setup">
              <h2>Monthly Budget</h2>
              <p className="amount">
              Current Budget: ₡{formatNumber(budget)}
              </p>
              <button
              className="btn-add"
              onClick={()=>{
                const newBudget = prompt(
                  "Enter monthly budget:",
                  budget
                )
                if(newBudget !== null){
                  setBudget(Number(newBudget))
                  fetch(
                  `${API_URL}/api/budget`,
                  {
                    method:"POST",
                    headers:{
                    "Content-Type":"application/json"
                    },
                    body:JSON.stringify({
                      month:currentMonth,
                      year:currentYear,
                      budget:Number(newBudget)
                    })
                  }
                  )
                }
              }}
              >
              Update Monthly Budget
              </button>
              </section>
            </>
          ) : (
            <section className="history-view">
              <h2>📋 Monthly Expense History</h2>
              {currentMonthExpenses.length === 0 ? (
                <p className="empty-state">No expense history yet.</p>
              ) : (
                <div className="month-section">
                  <div className="month-header">
                    <h3>{currentMonth} {currentYear}</h3>
                    <div className="month-stats">
                      <span className="month-stat">Total Budget: ₡{formatNumber(budget)}</span>
                      <span className="month-stat">Total Expenses: ₡{formatNumber(monthlyTotalWithRecurring)}</span>
                      <span className="month-stat remaining">Remaining: ₡{formatNumber(monthlyRemaining)}</span>
                    </div>
                  </div>
                  <div className="month-expenses">
                    {currentMonthExpenses.map(expense => (
                      <div key={expense.id} className="history-item">
                        <div className="history-details">
                          <p className="history-name">{expense.name}</p>
                          <p className="history-date">{new Date(expense.date).toLocaleDateString()}</p>
                        </div>
                        <p className="history-amount">₡{formatNumber(expense.amount)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  )
}

function getCategoryColor(index) {
  const colors = ['#38bdf8', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6366f1']
  return colors[index % colors.length]
}

export default App
