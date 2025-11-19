import Sidebar from '@/components/shared/Sidebar'
import Navbar from '@/components/shared/Navbar'
import { getServerSessionSafe } from '@/lib/auth'
import Card from '@/components/ui/Card'

export default async function DashboardPage() {
  const session = await getServerSessionSafe()
  if (!session) {
    return (
      <div className="p-6">Redirecionando...</div>
    )
  }
  return (
    <div className="min-h-screen bg-gray-50">
      {/* @ts-expect-error Async Server Component */}
      <Navbar />
      <div className="mx-auto flex w-full max-w-7xl">
        <Sidebar active="/dashboard" />
        <main className="flex-1 p-6">
          <h1 className="mb-4 text-2xl font-semibold">Visão Geral</h1>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card><div className="text-sm text-gray-600">Agendamentos de hoje</div><div className="text-2xl font-bold">0</div></Card>
            <Card><div className="text-sm text-gray-600">Confirmados</div><div className="text-2xl font-bold">0</div></Card>
            <Card><div className="text-sm text-gray-600">Receita prevista</div><div className="text-2xl font-bold">R$ 0,00</div></Card>
          </div>
        </main>
      </div>
    </div>
  )
}