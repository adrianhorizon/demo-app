'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/hooks/useAuth'
import { ArrowLeft, User, Loader2, CheckCircle } from 'lucide-react'

export default function SettingsSimplePage() {
  const { user, profile, loading: authLoading, updateProfileRole } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/')
    }
  }, [user, authLoading, router])

  const handleRoleChange = async (newRole: 'admin' | 'marca' | 'disenador') => {
    if (!user || !profile) return

    setLoading(true)
    setError('')
    setSuccess(false)

    try {
      const { error } = await updateProfileRole(user.id, newRole)

      if (error) {
        throw new Error(error)
      }

      setSuccess(true)
      setTimeout(() => {
        window.location.reload()
      }, 1500)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Error al cambiar el tipo de usuario'
      )
    } finally {
      setLoading(false)
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando configuración...</p>
        </div>
      </div>
    )
  }

  if (!user || !profile) {
    return null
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

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
                    Tipo de Usuario Actual
                  </label>
                  <div className="flex items-center space-x-2 mt-1">
                    <Badge
                      className={
                        profile.role === 'admin'
                          ? 'bg-red-100 text-red-800'
                          : profile.role === 'marca'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-purple-100 text-purple-800'
                      }
                    >
                      {profile.role === 'admin'
                        ? 'Administrador'
                        : profile.role === 'marca'
                          ? 'Marca'
                          : 'Diseñador'}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Role Change */}
          <Card>
            <CardHeader>
              <CardTitle>Cambiar Tipo de Usuario</CardTitle>
              <CardDescription>
                Selecciona el tipo de usuario que mejor se adapte a tu rol
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid gap-3">
                  <Button
                    variant={profile.role === 'admin' ? 'default' : 'outline'}
                    onClick={() => handleRoleChange('admin')}
                    disabled={loading}
                    className="justify-start"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      <div className="text-left">
                        <div className="font-medium">Administrador</div>
                        <div className="text-sm text-gray-500">
                          Gestiona todos los proyectos y usuarios
                        </div>
                      </div>
                    </div>
                  </Button>

                  <Button
                    variant={profile.role === 'marca' ? 'default' : 'outline'}
                    onClick={() => handleRoleChange('marca')}
                    disabled={loading}
                    className="justify-start"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <div className="text-left">
                        <div className="font-medium">Marca</div>
                        <div className="text-sm text-gray-500">
                          Crea y gestiona tus propios proyectos
                        </div>
                      </div>
                    </div>
                  </Button>

                  <Button
                    variant={
                      profile.role === 'disenador' ? 'default' : 'outline'
                    }
                    onClick={() => handleRoleChange('disenador')}
                    disabled={loading}
                    className="justify-start"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                      <div className="text-left">
                        <div className="font-medium">Diseñador</div>
                        <div className="text-sm text-gray-500">
                          Ve y trabaja en proyectos asignados
                        </div>
                      </div>
                    </div>
                  </Button>
                </div>

                {error && (
                  <div className="flex items-center space-x-2 text-sm text-red-600 bg-red-50 p-3 rounded-md">
                    <span>{error}</span>
                  </div>
                )}

                {success && (
                  <div className="flex items-center space-x-2 text-sm text-green-600 bg-green-50 p-3 rounded-md">
                    <CheckCircle className="w-4 h-4" />
                    <span>Tipo de usuario actualizado correctamente</span>
                  </div>
                )}

                {loading && (
                  <div className="flex items-center space-x-2 text-sm text-blue-600 bg-blue-50 p-3 rounded-md">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Actualizando...</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
