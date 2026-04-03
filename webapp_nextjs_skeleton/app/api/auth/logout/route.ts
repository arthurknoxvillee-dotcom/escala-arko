import { NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"

export async function POST() {
  // Clear both tokens
  cookies().delete('arko_token')
  cookies().delete('arko_admin_token')

  return NextResponse.redirect(new URL('/', import.meta.url))
}
