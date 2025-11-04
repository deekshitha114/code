"use client"

import type React from "react"

import { useEffect, useState } from "react"
import "../styles/transactions.css"

interface Transaction {
  id: number
  type: string
  category: string
  amount: number
  date: string
  description: string
}

export default function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(false)
  const [filterType, setFilterType] = useState("all")
  const [formData, setFormData] = useState({
    type: "expense",
    category: "Groceries",
    amount: "",
    description: "",
  })

  useEffect(() => {
    fetchTransactions()
  }, [])

  const fetchTransactions = async () => {
    try {
      const res = await fetch("/api/transactions")
      const data = await res.json()
      setTransactions(data)
    } catch (error) {
      console.error("Error:", error)
    }
  }

  const filteredTransactions = filterType === "all" ? transactions : transactions.filter((t) => t.type === filterType)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.amount) return

    setLoading(true)
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          amount: Number.parseFloat(formData.amount),
        }),
      })
      if (res.ok) {
        setFormData({ type: "expense", category: "Groceries", amount: "", description: "" })
        fetchTransactions()
      }
    } catch (error) {
      console.error("Error:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await fetch(`/api/transactions?id=${id}`, { method: "DELETE" })
      fetchTransactions()
    } catch (error) {
      console.error("Error:", error)
    }
  }

  return (
    <div className="transactions-container">
      <div className="transactions-header">
        <div>
          <h2>Transactions</h2>
          <p className="transactions-subtitle">Manage your income and expenses</p>
        </div>
        <div className="filter-buttons">
          <button className={`filter-btn ${filterType === "all" ? "active" : ""}`} onClick={() => setFilterType("all")}>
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

      <div className="transactions-grid">
        <div className="add-transaction-card">
          <h3>Add New Transaction</h3>
          <form onSubmit={handleSubmit} className="transaction-form">
            <div className="form-group">
              <label>Type</label>
              <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })}>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>

            <div className="form-group">
              <label>Category</label>
              <input
                type="text"
                placeholder="e.g., Groceries"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Amount</label>
              <input
                type="number"
                placeholder="0.00"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <input
                type="text"
                placeholder="Optional"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Adding..." : "Add Transaction"}
            </button>
          </form>
        </div>

        <div className="transactions-list">
          <h3>Transaction History</h3>
          <div className="list-container">
            {filteredTransactions.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <div className="empty-text">No transactions found</div>
              </div>
            ) : (
              filteredTransactions.map((t) => (
                <div key={t.id} className={`transaction-row ${t.type}`}>
                  <div className="transaction-row-info">
                    <div className="transaction-row-category">{t.category}</div>
                    <div className="transaction-row-meta">
                      <span className="date">{new Date(t.date).toLocaleDateString()}</span>
                      {t.description && <span className="desc">{t.description}</span>}
                    </div>
                  </div>
                  <div className="transaction-row-amount">
                    <span className={`amount ${t.type}`}>
                      {t.type === "income" ? "+" : "-"}${t.amount.toFixed(2)}
                    </span>
                    <button className="btn-delete" onClick={() => handleDelete(t.id)} title="Delete transaction">
                      ✕
                    </button>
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
