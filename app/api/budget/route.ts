import { type NextRequest, NextResponse } from "next/server"

let budgets: any[] = [
  { id: 1, category: "Food & Dining", limit: 800, spent: 450 },
  { id: 2, category: "Transportation", limit: 400, spent: 200 },
  { id: 3, category: "Entertainment", limit: 300, spent: 150 },
  { id: 4, category: "Shopping", limit: 500, spent: 350 },
  { id: 5, category: "Utilities", limit: 300, spent: 200 },
]

export async function GET() {
  return NextResponse.json(budgets)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const newBudget = {
    id: Math.max(...budgets.map((b) => b.id), 0) + 1,
    ...body,
  }
  budgets.push(newBudget)
  return NextResponse.json(newBudget, { status: 201 })
}

export async function PUT(request: NextRequest) {
  const body = await request.json()
  budgets = budgets.map((b) => (b.id === body.id ? body : b))
  return NextResponse.json(body)
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const id = Number(searchParams.get("id"))
  budgets = budgets.filter((b) => b.id !== id)
  return NextResponse.json({ success: true })
}
