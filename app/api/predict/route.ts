import { NextResponse } from 'next/server'

const BACKEND_URL = 'https://trycloudflare.com'

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const res = await fetch(BACKEND_URL, {
      method: 'POST',
      body: formData,
    })

    if (!res.ok) {
      return NextResponse.json({ error: `Backend error ${res.status}` }, { status: res.status })
    }

    const data = await res.json()
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}
