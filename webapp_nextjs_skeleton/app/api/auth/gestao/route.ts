import { NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const username = formData.get('username')?.toString()
    const password = formData.get('password')?.toString()

    // Simple auth - replace with Supabase auth or database check
    if (username === 'gestaoadm' && password === 'admin123') {
      const token = Buffer.from(JSON.stringify({ role: 'admin', username })).toString('base64')

      cookies().set('arko_admin_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 30, // 30 days
        path: '/'
      })

      return NextResponse.redirect(new URL('/admin', request.url))
    }

    return NextResponse.json({ error: "Credenciais inválidas" }, { status: 401 })
  } catch (error) {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
