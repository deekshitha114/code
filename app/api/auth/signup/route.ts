import { type NextRequest, NextResponse } from "next/server"

// In-memory user store (replace with database in production)
const registeredUsers = [
  {
    id: "1",
    email: "demo@example.com",
    password: "demo123",
    fullName: "Demo User",
  },
]

export async function POST(request: NextRequest) {
  try {
    const { fullName, email, password } = await request.json()

    if (!fullName || !email || !password) {
      return NextResponse.json({ message: "All fields are required" }, { status: 400 })
    }

    // Check if user already exists
    if (registeredUsers.some((u) => u.email === email)) {
      return NextResponse.json({ message: "Email already registered" }, { status: 409 })
    }

    // Create new user
    const newUser = {
      id: String(registeredUsers.length + 1),
      email,
      password,
      fullName,
    }

    registeredUsers.push(newUser)

    // Generate token (in production, use JWT)
    const token = Buffer.from(`${newUser.id}:${Date.now()}`).toString("base64")

    return NextResponse.json(
      {
        token,
        user: {
          id: newUser.id,
          email: newUser.email,
          fullName: newUser.fullName,
        },
      },
      { status: 201 },
    )
  } catch (error) {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
