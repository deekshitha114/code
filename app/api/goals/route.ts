import { type NextRequest, NextResponse } from "next/server"

let goals: any[] = [
  { id: 1, name: "Emergency Fund", target: 10000, current: 6500, deadline: "2025-12-31", priority: "high" },
  { id: 2, name: "Vacation", target: 5000, current: 2100, deadline: "2025-06-30", priority: "medium" },
  { id: 3, name: "Car Fund", target: 20000, current: 8900, deadline: "2026-06-30", priority: "high" },
]

export async function GET() {
  return NextResponse.json(goals)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const newGoal = {
    id: Math.max(...goals.map((g) => g.id), 0) + 1,
    ...body,
  }
  goals.push(newGoal)
  return NextResponse.json(newGoal, { status: 201 })
}

export async function PUT(request: NextRequest) {
  const body = await request.json()
  goals = goals.map((g) => (g.id === body.id ? body : g))
  return NextResponse.json(body)
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const id = Number(searchParams.get("id"))
  goals = goals.filter((g) => g.id !== id)
  return NextResponse.json({ success: true })
}
