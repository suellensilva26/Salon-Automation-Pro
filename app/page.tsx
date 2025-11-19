import Navbar from '@/components/shared/Navbar'
import Button from '@/components/ui/Button'
import Link from 'next/link'
import { getServerSessionSafe } from '@/lib/auth'

export default async function HomePage() {
  const session = await getServerSessionSafe()
  return (
    <div className="flex min-h-screen flex-col">
      {/* @ts-expect-error Async Server Component */}
      <Navbar />
      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center p-8">
        <div className="text-center">
          <h1 className="mb-4 text-3xl font-bold">Automação para salões: reduza no-show e aumente faturamento</h1>
          <p className="mb-6 text-gray-600">Plataforma profissional para confirmação automática via WhatsApp e analytics diário.</p>
          {session ? (
            <Link href="/dashboard"><Button>Ir para Dashboard</Button></Link>
          ) : (
            <div className="flex items-center justify-center gap-3">
              <Link href="/register"><Button>Começar agora</Button></Link>
              <Link href="/login"><Button variant="ghost">Entrar</Button></Link>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}