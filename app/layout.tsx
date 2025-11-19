import './globals.css'
import '../styles/design-system.css'
import type { ReactNode } from 'react'
import AuthProvider from '@/components/shared/AuthProvider'
import { Poppins, Inter, Playfair_Display } from 'next/font/google'

const poppins = Poppins({ subsets: ['latin'], weight: ['400','500','600','700'], variable: '--font-poppins' })
const inter = Inter({ subsets: ['latin'], weight: ['400','500','600','700'], variable: '--font-inter' })
const playfair = Playfair_Display({ subsets: ['latin'], weight: ['700'], variable: '--font-playfair' })

export const metadata = {
  title: 'Salon Automation Pro',
  description: 'Reduza no-show e aumente faturamento com automação',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${poppins.variable} ${inter.variable} ${playfair.variable}`}>
      <body className="font-sans">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  )
}