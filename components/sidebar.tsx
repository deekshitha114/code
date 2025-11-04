"use client"

import "./sidebar.css"

interface SidebarProps {
  isOpen: boolean
  activeTab: string
  setActiveTab: (tab: string) => void
}

export default function Sidebar({ isOpen, activeTab, setActiveTab }: SidebarProps) {
  const menuItems = [
    { id: "overview", label: "Overview", icon: "📊" },
    { id: "transactions", label: "Transactions", icon: "💳" },
    { id: "budget", label: "Budget", icon: "💰" },
    { id: "goals", label: "Goals", icon: "🎯" },
    { id: "reports", label: "Reports", icon: "📈" },
    { id: "insights", label: "AI Insights", icon: "✨" },
  ]

  return (
    <aside className={`sidebar ${isOpen ? "open" : "closed"}`}>
      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <button
            key={item.id}
            className={`sidebar-item ${activeTab === item.id ? "active" : ""}`}
            onClick={() => setActiveTab(item.id)}
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span className="sidebar-label">{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <button className="settings-btn">
          <span>⚙️</span>
          Settings
        </button>
      </div>
    </aside>
  )
}
