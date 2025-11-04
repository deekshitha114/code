"use client"

import type React from "react"

import { useEffect, useState } from "react"
import "../styles/budget.css"

interface Budget {
  id: number
  category: string
  limit: number
  spent: number
}

export default function Budget() {
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    category: "",
    limit: "",
  })
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editingAmount, setEditingAmount] = useState("")

  useEffect(() => {
    fetchBudgets()
  }, [])

  const fetchBudgets = async () => {
    try {
      const res = await fetch("/api/budget")
      const data = await res.json()
      setBudgets(data)
    } catch (error) {
      console.error("Error:", error)
    }
  }

  const handleAddBudget = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.category || !formData.limit) return

    setLoading(true)
    try {
      const res = await fetch("/api/budget", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: formData.category,
          limit: Number.parseFloat(formData.limit),
          spent: 0,
        }),
      })
      if (res.ok) {
        setFormData({ category: "", limit: "" })
        setShowForm(false)
        fetchBudgets()
      }
    } catch (error) {
      console.error("Error:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateSpending = async (budget: Budget) => {
    if (editingId !== budget.id) {
      setEditingId(budget.id)
      setEditingAmount(budget.spent.toString())
      return
    }

    if (editingAmount === "") return

    try {
      const res = await fetch("/api/budget", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...budget,
          spent: Number.parseFloat(editingAmount),
        }),
      })
      if (res.ok) {
        setEditingId(null)
        setEditingAmount("")
        fetchBudgets()
      }
    } catch (error) {
      console.error("Error:", error)
    }
  }

  const handleDeleteBudget = async (id: number) => {
    try {
      const res = await fetch(`/api/budget?id=${id}`, { method: "DELETE" })
      if (res.ok) {
        fetchBudgets()
      }
    } catch (error) {
      console.error("Error:", error)
    }
  }

  const getStatus = (percentage: number) => {
    if (percentage >= 100) return "exceeded"
    if (percentage >= 90) return "critical"
    if (percentage >= 75) return "warning"
    return "healthy"
  }

  const totalBudget = budgets.reduce((sum, b) => sum + b.limit, 0)
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0)
  const totalRemaining = totalBudget - totalSpent

  return (
    <div className="budget-container">
      <div className="budget-header">
        <div>
          <h2>Budget Management</h2>
          <p className="budget-subtitle">Set and track spending limits for each category</p>
        </div>
        <button className="btn-add-budget" onClick={() => setShowForm(!showForm)}>
          {showForm ? "Cancel" : "+ New Budget"}
        </button>
      </div>

      {showForm && (
        <div className="budget-form-card">
          <h3>Create New Budget</h3>
          <form onSubmit={handleAddBudget} className="budget-form">
            <div className="form-group">
              <label>Category</label>
              <input
                type="text"
                placeholder="e.g., Groceries"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Monthly Limit</label>
              <input
                type="number"
                placeholder="0.00"
                step="0.01"
                value={formData.limit}
                onChange={(e) => setFormData({ ...formData, limit: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Creating..." : "Create Budget"}
            </button>
          </form>
        </div>
      )}

      <div className="budget-summary-cards">
        <div className="summary-card">
          <span className="summary-label">Total Budget</span>
          <span className="summary-value">${totalBudget.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
        </div>
        <div className="summary-card">
          <span className="summary-label">Total Spent</span>
          <span className="summary-value">${totalSpent.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
        </div>
        <div className="summary-card">
          <span className="summary-label">Remaining</span>
          <span className="summary-value" style={{ color: totalRemaining >= 0 ? "#10b981" : "#ef4444" }}>
            ${totalRemaining.toLocaleString("en-US", { maximumFractionDigits: 0 })}
          </span>
        </div>
      </div>

      <div className="budget-grid">
        {budgets.map((budget) => {
          const percentage = (budget.spent / budget.limit) * 100
          const status = getStatus(percentage)
          const remaining = budget.limit - budget.spent

          return (
            <div key={budget.id} className={`budget-card ${status}`}>
              <div className="budget-card-header">
                <div>
                  <h3>{budget.category}</h3>
                  <span className={`status-badge ${status}`}>{status}</span>
                </div>
                <button className="btn-delete" onClick={() => handleDeleteBudget(budget.id)} title="Delete budget">
                  ✕
                </button>
              </div>

              <div className="budget-progress">
                <div className="progress-bar-container">
                  <div className="progress-bar-fill" style={{ width: `${Math.min(percentage, 100)}%` }}></div>
                </div>
                <div className="progress-text">
                  <span className="spent">${budget.spent.toFixed(0)}</span>
                  <span className="limit">/ ${budget.limit.toFixed(0)}</span>
                </div>
              </div>

              <div className="budget-stats">
                <div className="stat">
                  <span className="stat-label">Used</span>
                  <span className="stat-value">{percentage.toFixed(0)}%</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Remaining</span>
                  <span className="stat-value">${remaining.toFixed(0)}</span>
                </div>
              </div>

              <div className="budget-actions">
                {editingId === budget.id ? (
                  <div className="edit-form">
                    <input
                      type="number"
                      placeholder="Amount spent"
                      value={editingAmount}
                      onChange={(e) => setEditingAmount(e.target.value)}
                      step="0.01"
                    />
                    <button onClick={() => handleUpdateSpending(budget)} className="btn-save">
                      Save
                    </button>
                    <button onClick={() => setEditingId(null)} className="btn-cancel">
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button onClick={() => handleUpdateSpending(budget)} className="btn-edit">
                    Edit Spending
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {budgets.length === 0 && !showForm && (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <div className="empty-text">No budgets yet</div>
          <p className="empty-description">Create your first budget to start tracking expenses</p>
          <button className="btn-primary" onClick={() => setShowForm(true)}>
            Create Budget
          </button>
        </div>
      )}

      {budgets.length > 0 && (
        <div className="budget-summary">
          <h3>Budget Summary</h3>
          <div className="summary-table">
            <div className="summary-row header">
              <span>Category</span>
              <span>Limit</span>
              <span>Spent</span>
              <span>Remaining</span>
              <span>Progress</span>
            </div>
            {budgets.map((budget) => {
              const remaining = budget.limit - budget.spent
              const percentage = (budget.spent / budget.limit) * 100
              const status = getStatus(percentage)
              return (
                <div key={budget.id} className="summary-row">
                  <span className="category-name">{budget.category}</span>
                  <span>${budget.limit.toFixed(0)}</span>
                  <span>${budget.spent.toFixed(0)}</span>
                  <span style={{ color: remaining >= 0 ? "#10b981" : "#ef4444" }}>${remaining.toFixed(0)}</span>
                  <span className={`progress-badge ${status}`}>{percentage.toFixed(0)}%</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
