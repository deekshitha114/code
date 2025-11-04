"use client"

import Overview from "./pages/overview"
import Transactions from "./pages/transactions"
import Budget from "./pages/budget"
import Goals from "./pages/goals"
import Reports from "./pages/reports"
import Insights from "./pages/insights"

interface DashboardContentProps {
  activeTab: string
}

export default function DashboardContent({ activeTab }: DashboardContentProps) {
  const renderContent = () => {
    switch (activeTab) {
      case "overview":
        return <Overview />
      case "transactions":
        return <Transactions />
      case "budget":
        return <Budget />
      case "goals":
        return <Goals />
      case "reports":
        return <Reports />
      case "insights":
        return <Insights />
      default:
        return <Overview />
    }
  }

  return renderContent()
}
