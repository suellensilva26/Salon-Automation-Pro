import Sidebar from '@/components/shared/Sidebar'
import Navbar from '@/components/shared/Navbar'
import ClientList from '@/components/Clientes/ClientList'
import RiskClients from '@/components/Clientes/RiskClients'
import VIPClients from '@/components/Clientes/VIPClients'
import Link from 'next/link'

export default function ClientesPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* @ts-expect-error Async Server Component */}
      <Navbar />
      <div className="mx-auto flex w-full max-w-7xl">
        <Sidebar active="/clientes" />
        <main className="flex-1 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-2xl font-semibold">Clientes</h1>
            <Link href="#" className="text-brand">Adicionar cliente</Link>
          </div>
          <ClientList />
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            <RiskClients />
            <VIPClients />
          </div>
        </main>
      </div>
    </div>
  )
}