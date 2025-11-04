import { type NextRequest, NextResponse } from "next/server"

// In-memory storage for demo (replace with database in production)
let transactions: any[] = [
  { id: 1, type: "income", category: "Salary", amount: 5000, date: "2024-11-01", description: "Monthly salary" },
  { id: 2, type: "expense", category: "Rent", amount: 1500, date: "2024-11-02", description: "Apartment rent" },
  { id: 3, type: "expense", category: "Groceries", amount: 450, date: "2024-11-03", description: "Weekly groceries" },
  { id: 4, type: "expense", category: "Utilities", amount: 200, date: "2024-11-04", description: "Electric & water" },
  { id: 5, type: "income", category: "Freelance", amount: 1200, date: "2024-11-05", description: "Project work" },
]

export async function GET() {
  return NextResponse.json(transactions)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const newTransaction = {
    id: Math.max(...transactions.map((t) => t.id), 0) + 1,
    ...body,
    date: new Date().toISOString().split("T")[0],
  }
  transactions.push(newTransaction)
  return NextResponse.json(newTransaction, { status: 201 })
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const id = Number(searchParams.get("id"))
  transactions = transactions.filter((t) => t.id !== id)
  return NextResponse.json({ success: true })
}
