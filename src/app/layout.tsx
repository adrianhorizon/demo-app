import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Gestión de Proyectos de Diseño',
  description:
    'Plataforma de gestión de proyectos de diseño que conecta marcas con diseñadores talentosos',
  keywords: ['diseño', 'proyectos', 'marcas', 'diseñadores', 'gestión'],
  authors: [{ name: 'Project Manager Team' }],
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
