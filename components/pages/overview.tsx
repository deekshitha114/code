"use client"

import { useEffect, useState } from "react"
import "../styles/overview.css"

export default function Overview() {
  const [totalIncome, setTotalIncome] = useState(0)
  const [totalExpense, setTotalExpense] = useState(0)
  const [balance, setBalance] = useState(0)
  const [recentTransactions, setRecentTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await fetch("/api/transactions")
        const data = await res.json()

        const income = data.filter((t: any) => t.type === "income").reduce((sum: number, t: any) => sum + t.amount, 0)

        const expense = data.filter((t: any) => t.type === "expense").reduce((sum: number, t: any) => sum + t.amount, 0)

        setTotalIncome(income)
        setTotalExpense(expense)
        setBalance(income - expense)
        setRecentTransactions(data.slice(-5).reverse())
      } catch (error) {
        console.error("Error fetching transactions:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchTransactions()
  }, [])

  const getExpenseBreakdown = () => {
    const categories: Record<string, number> = {}
    recentTransactions.forEach((t: any) => {
      if (t.type === "expense") {
        categories[t.category] = (categories[t.category] || 0) + t.amount
      }
    })
    return Object.entries(categories).map(([name, amount]) => ({ name, amount }))
  }

  const expenseBreakdown = getExpenseBreakdown()

  return (
    <div className="overview-container">
      <div className="overview-header">
        <h2>Dashboard Overview</h2>
        <p className="overview-subtitle">Track your finances at a glance</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card income">
          <div className="stat-header">
            <span className="stat-label">Total Income</span>
            <span className="stat-icon">📈</span>
          </div>
          <div className="stat-value">${totalIncome.toLocaleString("en-US", { maximumFractionDigits: 0 })}</div>
          <div className="stat-meta">This month</div>
          <div className="stat-progress">
            <div className="progress-bar income"></div>
          </div>
        </div>

        <div className="stat-card expense">
          <div className="stat-header">
            <span className="stat-label">Total Expenses</span>
            <span className="stat-icon">📉</span>
          </div>
          <div className="stat-value">${totalExpense.toLocaleString("en-US", { maximumFractionDigits: 0 })}</div>
          <div className="stat-meta">This month</div>
          <div className="stat-progress">
            <div className="progress-bar expense"></div>
          </div>
        </div>

        <div className="stat-card balance">
          <div className="stat-header">
            <span className="stat-label">Balance</span>
            <span className="stat-icon">💵</span>
          </div>
          <div className="stat-value" style={{ color: balance >= 0 ? "#10b981" : "#ef4444" }}>
            ${balance.toLocaleString("en-US", { maximumFractionDigits: 0 })}
          </div>
          <div className="stat-meta">Available</div>
          <div className="stat-progress">
            <div className="progress-bar balance"></div>
          </div>
        </div>

        <div className="stat-card savings">
          <div className="stat-header">
            <span className="stat-label">Savings Rate</span>
            <span className="stat-icon">🎯</span>
          </div>
          <div className="stat-value">{totalIncome > 0 ? Math.round((balance / totalIncome) * 100) : 0}%</div>
          <div className="stat-meta">Of income</div>
          <div className="stat-progress">
            <div
              className="progress-bar savings"
              style={{ width: `${totalIncome > 0 ? Math.min((balance / totalIncome) * 100, 100) : 0}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="charts-section">
        <div className="chart-container">
          <h3>Expense Breakdown</h3>
          {expenseBreakdown.length > 0 ? (
            <div className="expense-list">
              {expenseBreakdown.map((category, idx) => {
                const percentage = totalExpense > 0 ? (category.amount / totalExpense) * 100 : 0
                const colors = ["#2563eb", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"]
                return (
                  <div key={idx} className="expense-item">
                    <div className="expense-info">
                      <span className="expense-name">{category.name}</span>
                      <span className="expense-amount">${category.amount.toFixed(2)}</span>
                    </div>
                    <div className="expense-bar">
                      <div
                        className="expense-bar-fill"
                        style={{ width: `${percentage}%`, backgroundColor: colors[idx % colors.length] }}
                      ></div>
                    </div>
                    <span className="expense-percent">{percentage.toFixed(0)}%</span>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="empty-state">No expense data available</div>
          )}
        </div>

        <div className="recent-transactions">
          <h3>Recent Transactions</h3>
          <div className="transaction-list">
            {recentTransactions.length === 0 ? (
              <div className="empty-state">No transactions yet</div>
            ) : (
              recentTransactions.map((t: any) => (
                <div key={t.id} className={`transaction-item ${t.type}`}>
                  <div className="transaction-info">
                    <div className="transaction-category">{t.category}</div>
                    <div className="transaction-desc">{t.description}</div>
                  </div>
                  <div className={`transaction-amount ${t.type}`}>
                    {t.type === "income" ? "+" : "-"}${t.amount.toFixed(2)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
