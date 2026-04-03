import { NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"
import { cookies } from "next/headers"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const cpf = formData.get('cpf')?.toString()?.replace(/[^0-9]/g, '')

    if (!cpf || cpf.length !== 11) {
      return NextResponse.json({ error: "CPF inválido" }, { status: 400 })
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('cpf', cpf)
      .eq('active', true)
      .single()

    if (error || !data) {
      return NextResponse.json({ error: "Funcionário não encontrado" }, { status: 401 })
    }

    // In future: compare hashed password with '1234'
    const token = Buffer.from(JSON.stringify({ userId: data.id, cpf: data.cpf, role: 'funcionario' })).toString('base64')

    cookies().set('arko_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/'
    })

    return NextResponse.redirect(new URL('/funcionario', request.url))
  } catch (error) {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 })
  }
}
