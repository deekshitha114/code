"use client"

import { useEffect, useState } from "react"
import "../styles/insights.css"

export default function Insights() {
  const [transactions, setTransactions] = useState<any[]>([])
  const [insights, setInsights] = useState<any[]>([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/transactions")
        const data = await res.json()
        setTransactions(data)
        generateInsights(data)
      } catch (error) {
        console.error("Error:", error)
      }
    }

    fetchData()
  }, [])

  const generateInsights = (data: any[]) => {
    const generatedInsights = []

    // Calculate totals
    const totalIncome = data.filter((t) => t.type === "income").reduce((sum, t) => sum + t.amount, 0)
    const totalExpense = data.filter((t) => t.type === "expense").reduce((sum, t) => sum + t.amount, 0)

    // Category analysis
    const categorySpending: Record<string, number> = {}
    data.forEach((t: any) => {
      if (t.type === "expense") {
        categorySpending[t.category] = (categorySpending[t.category] || 0) + t.amount
      }
    })

    const highestSpendingCategory = Object.entries(categorySpending).sort((a, b) => b[1] - a[1])[0]

    if (highestSpendingCategory && highestSpendingCategory[1] > totalExpense * 0.3) {
      generatedInsights.push({
        icon: "💰",
        title: "High Spending Alert",
        description: `Your ${highestSpendingCategory[0]} spending (${((highestSpendingCategory[1] / totalExpense) * 100).toFixed(0)}% of total) is higher than usual. Consider setting tighter limits.`,
        priority: "critical",
      })
    }

    if (totalIncome > 0) {
      const savingsRate = ((totalIncome - totalExpense) / totalIncome) * 100
      if (savingsRate > 30) {
        generatedInsights.push({
          icon: "🎉",
          title: "Great Savings Rate",
          description: `You're saving ${savingsRate.toFixed(0)}% of your income. Excellent financial discipline!`,
          priority: "success",
        })
      } else if (savingsRate < 10) {
        generatedInsights.push({
          icon: "⚠️",
          title: "Low Savings Rate",
          description: `You're only saving ${savingsRate.toFixed(0)}% of your income. Try to increase this to 20%+ for better financial security.`,
          priority: "warning",
        })
      }
    }

    if (data.length > 0) {
      const incomeTransactions = data.filter((t) => t.type === "income")
      if (incomeTransactions.length > 0) {
        const avgIncome = totalIncome / incomeTransactions.length
        generatedInsights.push({
          icon: "📊",
          title: "Income Analysis",
          description: `Your average income transaction is $${avgIncome.toFixed(0)}. You have ${incomeTransactions.length} income entries.`,
          priority: "info",
        })
      }
    }

    const expenseTransactions = data.filter((t) => t.type === "expense")
    if (expenseTransactions.length > 0) {
      const avgExpense = totalExpense / expenseTransactions.length
      generatedInsights.push({
        icon: "📉",
        title: "Expense Patterns",
        description: `Your average expense is $${avgExpense.toFixed(0)} across ${expenseTransactions.length} transactions. Focus on frequent small purchases to save more.`,
        priority: "info",
      })
    }

    if (Object.keys(categorySpending).length > 5) {
      generatedInsights.push({
        icon: "🎯",
        title: "Diversified Spending",
        description: `You're spending across ${Object.keys(categorySpending).length} different categories. Consider consolidating to reduce complexity.`,
        priority: "info",
      })
    }

    setInsights(generatedInsights.length > 0 ? generatedInsights : getDefaultInsights())
  }

  const getDefaultInsights = () => [
    {
      icon: "💡",
      title: "Budget Tips",
      description:
        "Start by tracking your expenses in different categories to understand your spending patterns better.",
      priority: "info",
    },
    {
      icon: "🎯",
      title: "Set Goals",
      description: "Create financial goals to stay motivated and focused on your savings targets.",
      priority: "success",
    },
  ]

  const priorityOrder = { critical: 0, warning: 1, success: 2, info: 3 }

  return (
    <div className="insights-container">
      <div className="insights-header">
        <h2>AI-Powered Financial Insights</h2>
        <p className="insights-subtitle">Personalized recommendations based on your spending</p>
      </div>

      <div className="insights-grid">
        {insights
          .sort(
            (a, b) =>
              priorityOrder[a.priority as keyof typeof priorityOrder] -
              priorityOrder[b.priority as keyof typeof priorityOrder],
          )
          .map((insight, idx) => (
            <div key={idx} className={`insight-card priority-${insight.priority}`}>
              <div className="insight-header">
                <span className="insight-icon">{insight.icon}</span>
                <h3>{insight.title}</h3>
              </div>
              <p className="insight-description">{insight.description}</p>
              <button className="insight-action">Learn More →</button>
            </div>
          ))}
      </div>

      <div className="recommendations-card">
        <h3>Personalized Recommendations</h3>
        <ul className="recommendations-list">
          <li>Automate 20% of your income to savings for better compound growth</li>
          <li>Review your expenses monthly to identify savings opportunities</li>
          <li>Create a budget for each spending category based on your average patterns</li>
          <li>Set up alerts for categories approaching their budget limits</li>
          <li>Consider the 50/30/20 rule: 50% needs, 30% wants, 20% savings</li>
        </ul>
      </div>
    </div>
  )
}
