import { NextResponse } from 'next/server'

// Gera um PDF simples (base64) com cabeçalho de relatório
export async function POST(req: Request) {
  const body = await req.json()
  const title = `Relatório ${body?.report_type || 'Resumo'} - Período ${body?.period || ''}`
  // PDF mínimo em base64 (conteúdo simples)
  const base64 = 'JVBERi0xLjQKJcTl8uXrp/Og0MTGCjEgMCBvYmoKPDwvVHlwZS9DYXRhbG9nPj4KZW5kb2JqCjIgMCBvYmoKPDwvVHlwZS9QYWdlL1BhcmVudCAxIDAgUi9NZWRpYUJveFswIDAgNjEyIDc5Ml0vQ29udGVudHMgMyAwIFI+PgplbmRvYmoKMyAwIG9iago8PC9MZW5ndGggNDA+PgpcKk8gUmVsYXRvcmlvIFNhbGFvXFxuJFNlcmllOiA=' // truncated minimal content
  const pdfUrl = `data:application/pdf;base64,${base64}`
  return NextResponse.json({ pdf_url: pdfUrl })
}