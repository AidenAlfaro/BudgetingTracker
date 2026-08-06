import express from 'express'
import pool from '../database.js'

const router = express.Router()


function getBiweekPeriod(date) {
  const d = new Date(date)
  return d.getDate() <= 15 ? 1 : 2
}


function getMonthKey(date) {
  return new Date(date).toLocaleDateString('en-US', { month: 'long' })
}


function getYear(date) {
  return new Date(date).getFullYear()
}


// GET expenses by month/year
router.get('/expenses/:month/:year', async (req, res) => {

  try {

    const { month, year } = req.params


    const result = await pool.query(
      `
      SELECT
        id,
        name,
        amount,
        expense_type AS type,
        expense_date AS date,
        month,
        year,
        biweek_period AS "biweekPeriod",
        frequency
      FROM expenses
      WHERE month = $1
      AND year = $2
      ORDER BY expense_date DESC
      `,
      [
        month,
        parseInt(year)
      ]
    )


    res.json(result.rows)


  } catch(err) {

    console.error(err)

    res.status(500).json({
      error: err.message
    })

  }

})


// GET biweekly expenses
router.get('/expenses/biweekly/:month/:year/:period', async (req,res)=>{

  try{

    const {
      month,
      year,
      period
    } = req.params


    const result = await pool.query(
      `
      SELECT
        id,
        name,
        amount,
        expense_type AS type,
        expense_date AS date,
        month,
        year,
        biweek_period AS "biweekPeriod",
        frequency
      FROM expenses
      WHERE month=$1
      AND year=$2
      AND biweek_period=$3
      ORDER BY expense_date DESC
      `,
      [
        month,
        parseInt(year),
        parseInt(period)
      ]
    )


    res.json(result.rows)


  }catch(err){

    console.error(err)

    res.status(500).json({
      error:err.message
    })

  }

})


// CREATE EXPENSE
router.post('/expenses', async (req, res) => {

  console.log("\n============================")
  console.log("📥 BACKEND RECEIVED REQUEST")
  console.log(req.body)
  console.log("============================\n")


  const client = await pool.connect()

  try {


      const { name, amount, type, frequency, date } = req.body


      if (!name || !amount || !type || !date) {
        return res.status(400).json({
          error: 'Missing required fields'
        })
      }


      const expenseDate = new Date(date)

      const month = getMonthKey(expenseDate)
      const year = getYear(expenseDate)

      const biweekPeriod = getBiweekPeriod(expenseDate)

      const dateString = expenseDate
        .toISOString()
        .split('T')[0]


      await client.query(
        `INSERT INTO budgets (month, year, monthly_budget)
        VALUES ($1, $2, 0)
        ON CONFLICT (month, year)
        DO NOTHING`,
        [month, year]
      )


      let insertedIds = []


    if(frequency === "biweekly"){


      const dates = [
        new Date(expenseDate.getFullYear(), expenseDate.getMonth(), 1),
        new Date(expenseDate.getFullYear(), expenseDate.getMonth(), 16)
      ]


      for(const d of dates){


        const expenseMonth = getMonthKey(d)
        const expenseYear = getYear(d)
        const expensePeriod = getBiweekPeriod(d)


        const result = await client.query(
          `INSERT INTO expenses
          (
            name,
            amount,
            expense_type,
            frequency,
            expense_date,
            month,
            biweek_period,
            year
          )
          VALUES
          ($1,$2,$3,$4,$5,$6,$7,$8)
          RETURNING id`,
          [
            name,
            amount,
            type,
            frequency,
            d.toISOString().split('T')[0],
            expenseMonth,
            expensePeriod,
            expenseYear
          ]
        )


        insertedIds.push(result.rows[0].id)

      }


    }else{


      const result = await client.query(
        `INSERT INTO expenses
        (
          name,
          amount,
          expense_type,
          frequency,
          expense_date,
          month,
          biweek_period,
          year
        )
        VALUES
        ($1,$2,$3,$4,$5,$6,$7,$8)
        RETURNING id`,
        [
          name,
          amount,
          type,
          frequency || null,
          dateString,
          month,
          biweekPeriod,
          year
        ]
      )


      insertedIds.push(result.rows[0].id)

    }


      await updateMonthlySummary(
        getMonthKey(expenseDate),
        getYear(expenseDate),
        client
      )

      await updateBiweeklySummary(
        getMonthKey(expenseDate),
        getYear(expenseDate),
        client
      )


      res.json({
      ids: insertedIds,
      success:true
      })


    } catch(err){

      res.status(500).json({
        error: err.message
      })

    } finally {

      client.release()

    }

})



// DELETE EXPENSE
router.delete('/expenses/:id', async(req,res)=>{

  try{

    const {id}=req.params

    const expense = await pool.query(
      `
      SELECT name, frequency
      FROM expenses
      WHERE id=$1
      `,
      [id]
    )


    if(expense.rows[0]?.frequency === "biweekly"){

      await pool.query(
        `
        DELETE FROM expenses
        WHERE name=$1
        AND frequency='biweekly'
        `,
        [
          expense.rows[0].name
        ]
      )

    }else{

      await pool.query(
        `
        DELETE FROM expenses
        WHERE id=$1
        `,
        [id]
      )

    }


    res.json({
      success:true
    })


  }catch(err){

    res.status(500).json({
      error:err.message
    })

  }

})

// UPDATE EXPENSE
router.put('/expenses/:id', async(req,res)=>{

  try{

    const {id}=req.params

    const {
      name,
      amount,
      type
    } = req.body


    const result = await pool.query(
      `
      UPDATE expenses
      SET
        name=$1,
        amount=$2,
        expense_type=$3
      WHERE id=$4
      RETURNING *
      `,
      [
        name,
        amount,
        type,
        id
      ]
    )


    if(result.rows.length === 0){

      return res.status(404).json({
        error:"Expense not found"
      })

    }


    res.json({
      success:true,
      expense:result.rows[0]
    })


  }catch(err){

    console.error(err)

    res.status(500).json({
      error:err.message
    })

  }

})

// UPDATE EXPENSE
router.put('/expenses/:id', async(req,res)=>{

  try{

    const { id } = req.params

    const {
      name,
      amount,
      type
    } = req.body


    const result = await pool.query(
      `
      UPDATE expenses
      SET
        name=$1,
        amount=$2,
        expense_type=$3
      WHERE id=$4
      RETURNING *
      `,
      [
        name,
        amount,
        type,
        id
      ]
    )


    if(result.rows.length === 0){

      return res.status(404).json({
        error:"Expense not found"
      })

    }


    res.json({
      success:true,
      expense:result.rows[0]
    })


  }catch(err){

    console.error(err)

    res.status(500).json({
      error:err.message
    })

  }

})

// GET BUDGET
router.get('/budget/:month/:year', async(req,res)=>{

  try{

    const {month,year}=req.params


    const result=await pool.query(
      `SELECT * FROM budgets
       WHERE month=$1 AND year=$2`,
      [
        month,
        parseInt(year)
      ]
    )


    res.json(
      result.rows[0] || {
        monthly_budget:0
      }
    )


  }catch(err){

    res.status(500).json({
      error:err.message
    })

  }

})



// CREATE / UPDATE BUDGET
router.post('/budget', async(req,res)=>{

  try{

    const {
      month,
      year,
      budget
    }=req.body


    const result=await pool.query(

      `INSERT INTO budgets
      (
        month,
        year,
        monthly_budget
      )
      VALUES($1,$2,$3)

      ON CONFLICT(month,year)

      DO UPDATE SET
      monthly_budget=EXCLUDED.monthly_budget,
      updated_at=CURRENT_TIMESTAMP

      RETURNING *`,

      [
        month,
        parseInt(year),
        budget
      ]

    )


    await updateMonthlySummary(
      month,
      parseInt(year),
      pool
    )


    res.json({
      success:true,
      budget:result.rows[0]
    })


  }catch(err){

    res.status(500).json({
      error:err.message
    })

  }

})




// UPDATE MONTHLY SUMMARY

async function updateMonthlySummary(month,year,client){

  const budgetResult =
    await client.query(
      `SELECT monthly_budget
       FROM budgets
       WHERE month=$1
       AND year=$2`,
       [
        month,
        year
       ]
    )


  const expenseResult =
    await client.query(
      `SELECT COALESCE(SUM(amount),0) AS total
       FROM expenses
       WHERE month=$1
       AND year=$2`,
       [
        month,
        year
       ]
    )


  const totalExpenses =
    expenseResult.rows[0].total


  const totalBudget =
    budgetResult.rows[0]?.monthly_budget || 0


  await client.query(

    `INSERT INTO monthly_summary
    (
      month,
      year,
      total_expenses,
      total_budget,
      remaining_balance
    )

    VALUES($1,$2,$3,$4,$5)

    ON CONFLICT(month,year)

    DO UPDATE SET

    total_expenses=EXCLUDED.total_expenses,
    total_budget=EXCLUDED.total_budget,
    remaining_balance=EXCLUDED.remaining_balance,
    updated_at=CURRENT_TIMESTAMP`,

    [
      month,
      year,
      totalExpenses,
      totalBudget,
      totalBudget-totalExpenses
    ]

  )

}




// UPDATE BIWEEKLY SUMMARY

async function updateBiweeklySummary(month,year,client){

  const budgetResult =
    await client.query(
      `SELECT monthly_budget
       FROM budgets
       WHERE month=$1
       AND year=$2`,
       [
        month,
        year
       ]
    )


  const halfBudget =
    (budgetResult.rows[0]?.monthly_budget || 0) / 2


  for(const period of [1,2]){


    const result =
      await client.query(

        `SELECT COALESCE(SUM(amount),0) AS total
         FROM expenses
         WHERE month=$1
         AND year=$2
         AND biweek_period=$3`,

         [
          month,
          year,
          period
         ]

      )


    const total =
      result.rows[0].total



    await client.query(

      `INSERT INTO biweekly_summary

      (
        month,
        year,
        biweek_period,
        total_expenses,
        remaining_balance
      )

      VALUES($1,$2,$3,$4,$5)

      ON CONFLICT(month,year,biweek_period)

      DO UPDATE SET

      total_expenses=EXCLUDED.total_expenses,
      remaining_balance=EXCLUDED.remaining_balance,
      updated_at=CURRENT_TIMESTAMP`,

      [
        month,
        year,
        period,
        total,
        halfBudget-total
      ]

    )

  }

}




// GET MONTHLY SUMMARY
router.get('/summary/monthly/:month/:year',async(req,res)=>{

  try{

    const {month,year}=req.params

    const result =
      await pool.query(
        `SELECT *
         FROM monthly_summary
         WHERE month=$1
         AND year=$2`,
         [
          month,
          year
         ]
      )

    res.json(result.rows[0])

  }catch(err){

    res.status(500).json({
      error:err.message
    })

  }

})



// GET BIWEEK SUMMARY
router.get('/summary/biweekly/:month/:year/:period',async(req,res)=>{

  try{

    const {
      month,
      year,
      period
    }=req.params


    const result =
      await pool.query(

        `SELECT *
         FROM biweekly_summary
         WHERE month=$1
         AND year=$2
         AND biweek_period=$3`,

        [
          month,
          year,
          period
        ]

      )


    res.json(result.rows[0])


  }catch(err){

    res.status(500).json({
      error:err.message
    })

  }

})


export default router