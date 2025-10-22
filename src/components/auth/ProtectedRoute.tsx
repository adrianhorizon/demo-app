'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { Loader2 } from 'lucide-react'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRole?: 'admin' | 'marca' | 'disenador'
}

export function ProtectedRoute({
  children,
  requiredRole,
}: ProtectedRouteProps) {
  const { user, profile, loading } = useAuth()
  const router = useRouter()
  const [timeoutReached, setTimeoutReached] = useState(false)

  useEffect(() => {
    // Set timeout for loading
    const timeout = setTimeout(() => {
      if (loading) {
        setTimeoutReached(true)
      }
    }, 10000) // 10 second timeout

    return () => clearTimeout(timeout)
  }, [loading])

  useEffect(() => {
    if (!loading && !user) {
      router.push('/')
    }
  }, [loading, user, router])

  useEffect(() => {
    if (!loading && user && profile && requiredRole) {
      if (profile.role !== requiredRole) {
        router.push('/dashboard')
      }
    }
  }, [loading, user, profile, requiredRole, router])

  if (loading || timeoutReached) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">
            {timeoutReached ? 'Cargando...' : 'Verificando acceso...'}
          </p>
          {timeoutReached && (
            <p className="text-sm text-gray-500 mt-2">
              Si esto tarda mucho, recarga la página
            </p>
          )}
        </div>
      </div>
    )
  }

  if (!user || !profile) {
    return null
  }

  if (requiredRole && profile.role !== requiredRole) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Acceso Denegado
          </h1>
          <p className="text-gray-600 mb-4">
            No tienes permisos para acceder a esta página
          </p>
          <button
            onClick={() => router.push('/dashboard')}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Ir al Dashboard
          </button>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
