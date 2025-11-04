"use client"

import type React from "react"

import { useEffect, useState } from "react"
import "../styles/goals.css"

interface Goal {
  id: number
  name: string
  target: number
  current: number
  deadline: string
  priority: string
}

export default function Goals() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editAmount, setEditAmount] = useState("")
  const [newGoal, setNewGoal] = useState({
    name: "",
    target: "",
    deadline: "",
    priority: "medium",
  })

  useEffect(() => {
    fetchGoals()
  }, [])

  const fetchGoals = async () => {
    try {
      const res = await fetch("/api/goals")
      const data = await res.json()
      setGoals(data)
    } catch (error) {
      console.error("Error:", error)
    }
  }

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newGoal.name || !newGoal.target || !newGoal.deadline) return

    setLoading(true)
    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newGoal,
          target: Number.parseFloat(newGoal.target),
          current: 0,
        }),
      })
      if (res.ok) {
        setNewGoal({ name: "", target: "", deadline: "", priority: "medium" })
        fetchGoals()
      }
    } catch (error) {
      console.error("Error:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateProgress = async (goal: Goal, newCurrent?: number) => {
    if (editingId === goal.id) {
      if (editAmount === "") return
      newCurrent = Number.parseFloat(editAmount)
      setEditingId(null)
      setEditAmount("")
    } else {
      setEditingId(goal.id)
      setEditAmount(goal.current.toString())
      return
    }

    if (newCurrent === undefined) return

    try {
      const res = await fetch("/api/goals", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...goal, current: newCurrent }),
      })
      if (res.ok) {
        fetchGoals()
      }
    } catch (error) {
      console.error("Error:", error)
    }
  }

  const handleDeleteGoal = async (id: number) => {
    try {
      const res = await fetch(`/api/goals?id=${id}`, { method: "DELETE" })
      if (res.ok) {
        fetchGoals()
      }
    } catch (error) {
      console.error("Error:", error)
    }
  }

  const calculateMetrics = () => {
    const totalTarget = goals.reduce((sum, g) => sum + g.target, 0)
    const totalCurrent = goals.reduce((sum, g) => sum + g.current, 0)
    const completedGoals = goals.filter((g) => g.current >= g.target).length
    const totalGoals = goals.length

    return {
      totalTarget,
      totalCurrent,
      completedGoals,
      totalGoals,
      progress: totalTarget > 0 ? (totalCurrent / totalTarget) * 100 : 0,
    }
  }

  const metrics = calculateMetrics()

  return (
    <div className="goals-container">
      <div className="goals-header">
        <div>
          <h2>Financial Goals</h2>
          <p className="goals-subtitle">Set and track your financial objectives</p>
        </div>
      </div>

      {goals.length > 0 && (
        <div className="goals-metrics">
          <div className="metric-card">
            <span className="metric-label">Total Target</span>
            <span className="metric-value">
              ${metrics.totalTarget.toLocaleString("en-US", { maximumFractionDigits: 0 })}
            </span>
          </div>
          <div className="metric-card">
            <span className="metric-label">Current Progress</span>
            <span className="metric-value">
              ${metrics.totalCurrent.toLocaleString("en-US", { maximumFractionDigits: 0 })}
            </span>
          </div>
          <div className="metric-card">
            <span className="metric-label">Overall Progress</span>
            <span className="metric-value">{metrics.progress.toFixed(0)}%</span>
          </div>
          <div className="metric-card">
            <span className="metric-label">Goals Completed</span>
            <span className="metric-value">
              {metrics.completedGoals}/{metrics.totalGoals}
            </span>
          </div>
        </div>
      )}

      <div className="goals-content">
        <div className="goals-form-card">
          <h3>Create New Goal</h3>
          <form onSubmit={handleAddGoal} className="goals-form">
            <div className="form-group">
              <label>Goal Name</label>
              <input
                type="text"
                placeholder="e.g., Emergency Fund"
                value={newGoal.name}
                onChange={(e) => setNewGoal({ ...newGoal, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Target Amount</label>
              <input
                type="number"
                placeholder="0.00"
                step="0.01"
                value={newGoal.target}
                onChange={(e) => setNewGoal({ ...newGoal, target: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Target Date</label>
              <input
                type="date"
                value={newGoal.deadline}
                onChange={(e) => setNewGoal({ ...newGoal, deadline: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Priority</label>
              <select value={newGoal.priority} onChange={(e) => setNewGoal({ ...newGoal, priority: e.target.value })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Creating..." : "Create Goal"}
            </button>
          </form>
        </div>

        <div className="goals-list-card">
          <h3>Your Goals</h3>
          <div className="goals-list">
            {goals.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🎯</div>
                <div className="empty-text">No goals yet</div>
                <p className="empty-description">Create your first goal to start tracking progress</p>
              </div>
            ) : (
              goals.map((goal) => {
                const progress = (goal.current / goal.target) * 100
                const remaining = goal.target - goal.current
                const isCompleted = goal.current >= goal.target
                const daysRemaining = Math.ceil(
                  (new Date(goal.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
                )

                return (
                  <div
                    key={goal.id}
                    className={`goal-item ${isCompleted ? "completed" : ""} priority-${goal.priority}`}
                  >
                    <div className="goal-item-header">
                      <div className="goal-info">
                        <h4>{goal.name}</h4>
                        <p className="goal-deadline">
                          Due: {new Date(goal.deadline).toLocaleDateString()} (
                          {daysRemaining > 0 ? `${daysRemaining} days` : "Overdue"})
                        </p>
                      </div>
                      <span className={`goal-status ${isCompleted ? "completed" : ""}`}>{Math.round(progress)}%</span>
                    </div>

                    <div className="goal-progress-bar">
                      <div className="goal-progress-fill" style={{ width: `${Math.min(progress, 100)}%` }} />
                    </div>

                    <div className="goal-amounts">
                      <span>
                        ${goal.current.toFixed(0)} / ${goal.target.toFixed(0)}
                      </span>
                      <span className="goal-remaining">${remaining.toFixed(0)} remaining</span>
                    </div>

                    <div className="goal-actions">
                      {editingId === goal.id ? (
                        <div className="goal-edit-form">
                          <input
                            type="number"
                            placeholder="Current amount"
                            value={editAmount}
                            onChange={(e) => setEditAmount(e.target.value)}
                            step="0.01"
                          />
                          <button onClick={() => handleUpdateProgress(goal)} className="btn-save">
                            Save
                          </button>
                          <button onClick={() => setEditingId(null)} className="btn-cancel">
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <>
                          <button className="goal-btn-small" onClick={() => handleUpdateProgress(goal)}>
                            Edit Amount
                          </button>
                          <button
                            className="goal-btn-delete"
                            onClick={() => handleDeleteGoal(goal.id)}
                            title="Delete goal"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
