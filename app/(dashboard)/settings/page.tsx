import Sidebar from '@/components/shared/Sidebar'
import Navbar from '@/components/shared/Navbar'
import Card from '@/components/ui/Card'
import SettingsTabs from '@/components/Settings/SettingsTabs'

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* @ts-expect-error Async Server Component */}
      <Navbar />
      <div className="mx-auto flex w-full max-w-7xl">
        <Sidebar active="/settings" />
        <main className="flex-1 p-6">
          <h1 className="mb-4 text-2xl font-semibold">Configurações</h1>
          <SettingsTabs />
        </main>
      </div>
    </div>
  )
}