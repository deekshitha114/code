"use client"

import { useEffect, useState } from "react"
import "../styles/reports.css"

export default function Reports() {
  const [transactions, setTransactions] = useState<any[]>([])
  const [monthlyData, setMonthlyData] = useState<any[]>([])
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null)
  const [filterType, setFilterType] = useState("all")
  const [dateRange, setDateRange] = useState({ start: "", end: "" })

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/transactions")
        const data = await res.json()
        setTransactions(data)

        const grouped: any = {}
        data.forEach((t: any) => {
          const month = t.date.substring(0, 7)
          if (!grouped[month]) {
            grouped[month] = { income: 0, expense: 0 }
          }
          if (t.type === "income") {
            grouped[month].income += t.amount
          } else {
            grouped[month].expense += t.amount
          }
        })

        const monthly = Object.entries(grouped)
          .sort()
          .map(([month, values]: any) => ({
            month,
            ...values,
            savings: values.income - values.expense,
          }))

        setMonthlyData(monthly)
        if (monthly.length > 0 && !selectedMonth) {
          setSelectedMonth(monthly[monthly.length - 1].month)
        }
      } catch (error) {
        console.error("Error:", error)
      }
    }

    fetchData()
  }, [])

  const categoryBreakdown = transactions.reduce((acc: any, t) => {
    const key = t.category
    if (!acc[key]) {
      acc[key] = { income: 0, expense: 0, count: 0 }
    }
    if (t.type === "income") {
      acc[key].income += t.amount
    } else {
      acc[key].expense += t.amount
    }
    acc[key].count += 1
    return acc
  }, {})

  const totalIncome = transactions.filter((t) => t.type === "income").reduce((sum, t) => sum + t.amount, 0)
  const totalExpense = transactions.filter((t) => t.type === "expense").reduce((sum, t) => sum + t.amount, 0)
  const maxMonthlyValue = Math.max(...monthlyData.map((m) => Math.max(m.income, m.expense)), 1)

  const handleExportCSV = () => {
    const headers = ["Date", "Type", "Category", "Amount", "Description"]
    const rows = transactions.map((t) => [t.date, t.type, t.category, t.amount, t.description])

    const csvContent = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `transactions-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
  }

  const handleGeneratePDF = () => {
    alert("PDF export feature coming soon! You can currently export as CSV.")
  }

  const selectedMonthTransactions =
    selectedMonth && monthlyData.find((m) => m.month === selectedMonth)
      ? transactions.filter((t) => t.date.startsWith(selectedMonth))
      : []

  const filteredTransactions =
    filterType === "all" ? selectedMonthTransactions : selectedMonthTransactions.filter((t) => t.type === filterType)

  return (
    <div className="reports-container">
      <div className="reports-header">
        <div>
          <h2>Financial Reports</h2>
          <p className="reports-subtitle">Analyze your spending patterns and trends</p>
        </div>
        <div className="export-buttons">
          <button onClick={handleExportCSV} className="btn-export">
            Export CSV
          </button>
          <button onClick={handleGeneratePDF} className="btn-export">
            Export PDF
          </button>
        </div>
      </div>

      <div className="reports-grid">
        <div className="report-card">
          <h3>Monthly Trend</h3>
          <div className="chart-area">
            {monthlyData.map((month) => (
              <div key={month.month} className="month-bar" onClick={() => setSelectedMonth(month.month)}>
                <div className="bar-label">{month.month}</div>
                <div className="bar-container">
                  <div className="bar-wrapper income">
                    <div
                      className="bar-segment income"
                      style={{ height: `${Math.min((month.income / maxMonthlyValue) * 100, 100)}%` }}
                      title={`Income: $${month.income.toFixed(2)}`}
                    />
                  </div>
                  <div className="bar-wrapper expense">
                    <div
                      className="bar-segment expense"
                      style={{ height: `${Math.min((month.expense / maxMonthlyValue) * 100, 100)}%` }}
                      title={`Expense: $${month.expense.toFixed(2)}`}
                    />
                  </div>
                </div>
                <div className={`bar-value ${month.savings >= 0 ? "positive" : "negative"}`}>
                  ${month.savings.toFixed(0)}
                </div>
              </div>
            ))}
          </div>
          <div className="chart-legend">
            <div className="legend-item">
              <span className="legend-color income"></span>
              <span>Income</span>
            </div>
            <div className="legend-item">
              <span className="legend-color expense"></span>
              <span>Expense</span>
            </div>
          </div>
        </div>

        <div className="report-card">
          <h3>Category Breakdown</h3>
          <div className="category-list">
            {Object.entries(categoryBreakdown)
              .sort((a, b) => b[1].expense + b[1].income - (a[1].expense + a[1].income))
              .slice(0, 8)
              .map(([category, values]: any) => {
                const total = values.income + values.expense
                const expensePercent = values.expense > 0 ? (values.expense / totalExpense) * 100 : 0
                return (
                  <div key={category} className="category-item">
                    <div className="category-header">
                      <span className="category-name">{category}</span>
                      <span className="category-count">{values.count} trans.</span>
                    </div>
                    <div className="category-amounts">
                      {values.income > 0 && <span className="income">+${values.income.toFixed(0)}</span>}
                      {values.expense > 0 && <span className="expense">-${values.expense.toFixed(0)}</span>}
                    </div>
                    {values.expense > 0 && (
                      <div className="category-bar">
                        <div className="category-bar-fill" style={{ width: `${expensePercent}%` }}></div>
                      </div>
                    )}
                  </div>
                )
              })}
          </div>
        </div>
      </div>

      <div className="report-card full-width">
        <h3>Financial Overview</h3>
        <div className="overview-stats">
          <div className="stat">
            <span className="stat-label">Total Income</span>
            <span className="stat-amount income">
              ${totalIncome.toLocaleString("en-US", { maximumFractionDigits: 0 })}
            </span>
            <span className="stat-meta">{transactions.filter((t) => t.type === "income").length} transactions</span>
          </div>
          <div className="stat">
            <span className="stat-label">Total Expenses</span>
            <span className="stat-amount expense">
              ${totalExpense.toLocaleString("en-US", { maximumFractionDigits: 0 })}
            </span>
            <span className="stat-meta">{transactions.filter((t) => t.type === "expense").length} transactions</span>
          </div>
          <div className="stat">
            <span className="stat-label">Net Savings</span>
            <span className="stat-amount" style={{ color: totalIncome - totalExpense >= 0 ? "#10b981" : "#ef4444" }}>
              ${(totalIncome - totalExpense).toLocaleString("en-US", { maximumFractionDigits: 0 })}
            </span>
            <span className="stat-meta">Overall balance</span>
          </div>
          <div className="stat">
            <span className="stat-label">Savings Rate</span>
            <span className="stat-amount">
              {totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 0}%
            </span>
            <span className="stat-meta">Of total income</span>
          </div>
        </div>
      </div>

      {selectedMonth && selectedMonthTransactions.length > 0 && (
        <div className="report-card full-width">
          <div className="month-detail-header">
            <div>
              <h3>Transactions for {selectedMonth}</h3>
              <div className="detail-filters">
                <button
                  className={`filter-btn ${filterType === "all" ? "active" : ""}`}
                  onClick={() => setFilterType("all")}
                >
                  All
                </button>
                <button
                  className={`filter-btn ${filterType === "income" ? "active" : ""}`}
                  onClick={() => setFilterType("income")}
                >
                  Income
                </button>
                <button
                  className={`filter-btn ${filterType === "expense" ? "active" : ""}`}
                  onClick={() => setFilterType("expense")}
                >
                  Expenses
                </button>
              </div>
            </div>
            <button className="close-btn" onClick={() => setSelectedMonth(null)}>
              Close
            </button>
          </div>
          <div className="month-transactions">
            {filteredTransactions.length === 0 ? (
              <div className="empty-detail">No transactions of this type</div>
            ) : (
              filteredTransactions.map((t: any) => (
                <div key={t.id} className={`transaction-detail ${t.type}`}>
                  <div className="transaction-detail-info">
                    <span className="category">{t.category}</span>
                    <span className="date">{t.date}</span>
                    {t.description && <span className="description">{t.description}</span>}
                  </div>
                  <div className="transaction-detail-amount">
                    {t.type === "income" ? "+" : "-"}${t.amount.toFixed(2)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <div className="report-card full-width">
        <h3>Key Metrics</h3>
        <div className="metrics-grid">
          <div className="metric">
            <span className="metric-title">Average Monthly Income</span>
            <span className="metric-value">
              ${monthlyData.length > 0 ? (totalIncome / monthlyData.length).toFixed(0) : 0}
            </span>
          </div>
          <div className="metric">
            <span className="metric-title">Average Monthly Expense</span>
            <span className="metric-value">
              ${monthlyData.length > 0 ? (totalExpense / monthlyData.length).toFixed(0) : 0}
            </span>
          </div>
          <div className="metric">
            <span className="metric-title">Highest Spending Category</span>
            <span className="metric-value">
              {Object.entries(categoryBreakdown).sort(
                (a, b) => (b[1].expense as number) - (a[1].expense as number),
              )[0]?.[0] || "N/A"}
            </span>
          </div>
          <div className="metric">
            <span className="metric-title">Total Transactions</span>
            <span className="metric-value">{transactions.length}</span>
          </div>
          <div className="metric">
            <span className="metric-title">Categories Tracked</span>
            <span className="metric-value">{Object.keys(categoryBreakdown).length}</span>
          </div>
          <div className="metric">
            <span className="metric-title">Data Period</span>
            <span className="metric-value">{monthlyData.length > 0 ? `${monthlyData.length} months` : "No data"}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
