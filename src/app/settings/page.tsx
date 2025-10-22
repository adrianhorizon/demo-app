'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { UserRoleSelector } from '@/components/auth/UserRoleSelector'
import { useAuth } from '@/hooks/useAuth'
import { ArrowLeft, User, Settings, Loader2 } from 'lucide-react'

export default function SettingsPage() {
  const { user, profile, loading: authLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    // Add timeout to prevent infinite loading
    const timeout = setTimeout(() => {
      if (authLoading) {
        console.warn('Auth loading timeout in settings')
        router.push('/')
      }
    }, 10000) // 10 second timeout

    return () => clearTimeout(timeout)
  }, [authLoading, router])

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/')
    }
  }, [user, authLoading, router])

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando configuración...</p>
          <p className="text-sm text-gray-500 mt-2">
            Si esto tarda mucho, recarga la página
          </p>
        </div>
      </div>
    )
  }

  if (!user || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Redirigiendo...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={() => router.back()}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Configuración
                </h1>
                <p className="text-gray-600">
                  Gestiona tu cuenta y preferencias
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* User Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="w-5 h-5" />
                <span>Información del Usuario</span>
              </CardTitle>
              <CardDescription>Detalles de tu cuenta y perfil</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Nombre
                  </label>
                  <p className="text-sm text-gray-900">{profile.full_name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <p className="text-sm text-gray-900">{profile.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Tipo de Usuario
                  </label>
                  <p className="text-sm text-gray-900 capitalize">
                    {profile.role === 'admin'
                      ? 'Administrador'
                      : profile.role === 'marca'
                        ? 'Marca'
                        : 'Diseñador'}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Miembro desde
                  </label>
                  <p className="text-sm text-gray-900">
                    {new Date(profile.created_at).toLocaleDateString('es-ES', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Role Selector */}
          <UserRoleSelector />
        </div>
      </div>
    </div>
  )
}
