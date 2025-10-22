'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/hooks/useAuth'
import {
  User,
  CheckCircle,
  Loader2,
  AlertCircle,
  Briefcase,
  Palette,
  Shield,
  ArrowRight,
} from 'lucide-react'

export default function WelcomePage() {
  const { user, profile, loading: authLoading, updateProfileRole } = useAuth()
  const [selectedRole, setSelectedRole] = useState<
    'admin' | 'marca' | 'disenador'
  >('admin')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/')
      return
    }

    // Check if email is verified
    if (user && !user.email_confirmed_at) {
      router.push('/verify-email')
      return
    }

    // Check if user is new (created in last hour) or doesn't have a role set
    if (user && profile) {
      const createdAt = new Date(profile.created_at)
      const now = new Date()
      const timeDiff = now.getTime() - createdAt.getTime()
      const hoursDiff = timeDiff / (1000 * 3600)

      // If user is not new (more than 1 hour old), redirect to dashboard
      if (hoursDiff >= 1) {
        router.push('/dashboard')
      }
    }
  }, [user, profile, authLoading, router])

  const roleOptions = [
    {
      value: 'marca',
      label: 'Marca',
      description: 'Puedes crear y gestionar tus propios proyectos de diseño',
      icon: Briefcase,
      color: 'bg-blue-100 text-blue-800',
      features: [
        'Crear proyectos de diseño',
        'Gestionar tus proyectos',
        'Conectar con diseñadores',
        'Subir archivos y especificaciones',
      ],
    },
    {
      value: 'disenador',
      label: 'Diseñador',
      description: 'Puedes ver y trabajar en proyectos asignados',
      icon: Palette,
      color: 'bg-purple-100 text-purple-800',
      features: [
        'Ver proyectos asignados',
        'Actualizar progreso',
        'Subir entregables',
        'Comunicarte con marcas',
      ],
    },
    {
      value: 'admin',
      label: 'Administrador',
      description: 'Puedes gestionar todos los proyectos y usuarios',
      icon: Shield,
      color: 'bg-red-100 text-red-800',
      features: [
        'Ver todos los proyectos',
        'Asignar proyectos a diseñadores',
        'Editar y eliminar proyectos',
        'Gestionar usuarios',
      ],
    },
  ]

  const handleRoleSelection = async () => {
    if (!user || !selectedRole) return

    setLoading(true)
    setError('')

    try {
      const { error: updateError } = await updateProfileRole(
        user.id,
        selectedRole
      )

      if (updateError) {
        throw new Error(updateError)
      }

      // Redirect to dashboard after successful role selection
      router.push('/dashboard')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Error al seleccionar el tipo de usuario'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleSkip = () => {
    // Keep default role (marca) and go to dashboard
    router.push('/dashboard')
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando...</p>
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
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                ¡Bienvenido, {profile.full_name}!
              </h1>
              <p className="text-gray-600">
                Selecciona el tipo de usuario que mejor se adapte a tu rol
              </p>
            </div>
            <Button variant="outline" onClick={handleSkip}>
              Omitir por ahora
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Configura tu Perfil
          </h2>
          <p className="text-lg text-gray-600">
            Por defecto tienes permisos de Administrador, pero puedes cambiar tu
            rol según tus necesidades
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {roleOptions.map((role) => (
            <Card
              key={role.value}
              className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                selectedRole === role.value
                  ? 'ring-2 ring-blue-500 shadow-lg'
                  : 'hover:shadow-md'
              }`}
              onClick={() =>
                setSelectedRole(role.value as 'admin' | 'marca' | 'disenador')
              }
            >
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 rounded-full bg-gray-100">
                  <role.icon className="w-8 h-8 text-gray-700" />
                </div>
                <CardTitle className="text-xl flex items-center justify-center space-x-2">
                  <span>{role.label}</span>
                  {role.value === 'admin' && (
                    <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">
                      Por Defecto
                    </span>
                  )}
                </CardTitle>
                <CardDescription>{role.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {role.features.map((feature, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      <span className="text-sm text-gray-600">{feature}</span>
                    </div>
                  ))}
                </div>
                {selectedRole === role.value && (
                  <div className="mt-4 flex items-center justify-center">
                    <Badge className={role.color}>
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Seleccionado
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {error && (
          <div className="flex items-center space-x-2 text-sm text-red-600 bg-red-50 p-4 rounded-md mb-6">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex justify-center space-x-4">
          <Button variant="outline" onClick={handleSkip} disabled={loading}>
            Omitir por ahora
          </Button>
          <Button
            onClick={handleRoleSelection}
            disabled={loading || !selectedRole}
            className="min-w-[200px]"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                {selectedRole === 'admin'
                  ? 'Continuar como Admin'
                  : `Continuar como ${selectedRole === 'marca' ? 'Marca' : 'Diseñador'}`}
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </div>

        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Puedes cambiar tu tipo de usuario en cualquier momento desde la
            configuración
          </p>
        </div>
      </div>
    </div>
  )
}
