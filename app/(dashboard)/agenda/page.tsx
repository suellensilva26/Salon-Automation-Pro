import Sidebar from '@/components/shared/Sidebar'
import Navbar from '@/components/shared/Navbar'

export default function AgendaPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* @ts-expect-error Async Server Component */}
      <Navbar />
      <div className="mx-auto flex w-full max-w-7xl">
        <Sidebar active="/agenda" />
        <main className="flex-1 p-6">
          <h1 className="mb-4 text-2xl font-semibold">Agenda</h1>
          <p className="text-gray-600">Em breve: calendário e confirmação automática via WhatsApp.</p>
        </main>
      </div>
    </div>
  )
}