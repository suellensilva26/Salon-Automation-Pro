import Link from 'next/link'
import { getServerSessionSafe } from '@/lib/auth'
import Button from '@/components/ui/Button'

export default async function Navbar() {
  const session = await getServerSessionSafe()
  return (
    <nav className="flex h-14 items-center justify-between border-b border-gray-200 bg-white px-4">
      <div className="flex items-center gap-3">
        <Link href="/" className="font-semibold text-brand">Salon Automation Pro</Link>
      </div>
      <div className="flex items-center gap-2">
        {session ? (
          <form action="/api/auth/signout" method="post">
            <Button type="submit" variant="ghost">Sair</Button>
          </form>
        ) : (
          <Link href="/login"><Button variant="ghost">Entrar</Button></Link>
        )}
      </div>
    </nav>
  )
}