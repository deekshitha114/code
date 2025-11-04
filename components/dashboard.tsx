"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Header from "./header"
import Sidebar from "./sidebar"
import DashboardContent from "./dashboard-content"
import "./dashboard.css"

export default function Dashboard() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("overview")
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const userStr = localStorage.getItem("user")
    const authToken = localStorage.getItem("authToken")

    if (!userStr || !authToken) {
      router.push("/auth/login")
      return
    }

    setUser(JSON.parse(userStr))
    setLoading(false)
  }, [router])

  if (loading) {
    return <div className="loading-container">Loading...</div>
  }

  return (
    <div className="dashboard-layout">
      <Header onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} user={user} />
      <div className="dashboard-container">
        <Sidebar isOpen={sidebarOpen} activeTab={activeTab} setActiveTab={setActiveTab} />
        <main className="dashboard-main">
          <DashboardContent activeTab={activeTab} />
        </main>
      </div>
    </div>
  )
}
