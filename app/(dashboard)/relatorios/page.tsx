import Sidebar from '@/components/shared/Sidebar'
import Navbar from '@/components/shared/Navbar'
import Card from '@/components/ui/Card'

export default function RelatoriosPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* @ts-expect-error Async Server Component */}
      <Navbar />
      <div className="mx-auto flex w-full max-w-7xl">
        <Sidebar active="/relatorios" />
        <main className="flex-1 p-6">
          <h1 className="mb-4 text-2xl font-semibold">Relatórios</h1>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Card>
              <div className="text-sm text-gray-600">Taxa de confirmação</div>
              <div className="text-2xl font-bold">0%</div>
            </Card>
            <Card>
              <div className="text-sm text-gray-600">Taxa de não comparecimento</div>
              <div className="text-2xl font-bold">0%</div>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}