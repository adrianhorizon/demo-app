'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import {
  User,
  CheckCircle,
  Loader2,
  AlertCircle,
  Briefcase,
  Palette,
  Shield,
} from 'lucide-react'

export function UserRoleSelector() {
  const { profile, user, updateProfileRole } = useAuth()
  const [selectedRole, setSelectedRole] = useState<
    'admin' | 'marca' | 'disenador'
  >(profile?.role || 'marca')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  // Update selected role when profile changes
  useEffect(() => {
    if (profile) {
      setSelectedRole(profile.role)
    }
  }, [profile])

  const handleRoleSelect = (value: string) => {
    setSelectedRole(value as 'admin' | 'marca' | 'disenador')
  }

  const roleOptions = [
    {
      value: 'marca',
      label: 'Marca',
      description: 'Puedes crear y gestionar tus propios proyectos de diseño',
      icon: Briefcase,
      color: 'bg-blue-100 text-blue-800',
    },
    {
      value: 'disenador',
      label: 'Diseñador',
      description: 'Puedes ver y trabajar en proyectos asignados',
      icon: Palette,
      color: 'bg-purple-100 text-purple-800',
    },
    {
      value: 'admin',
      label: 'Administrador',
      description: 'Puedes gestionar todos los proyectos y usuarios',
      icon: Shield,
      color: 'bg-red-100 text-red-800',
    },
  ]

  const handleRoleChange = async () => {
    if (!user || !profile) return

    setLoading(true)
    setError('')
    setSuccess(false)

    try {
      const { error } = await updateProfileRole(user.id, selectedRole)

      if (error) {
        throw new Error(error)
      }

      setSuccess(true)
      // Refresh the page to update the auth state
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

  if (!profile) return null

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <User className="w-5 h-5" />
          <span>Cambiar Tipo de Usuario</span>
        </CardTitle>
        <CardDescription>
          Selecciona el tipo de usuario que mejor se adapte a tu rol en la
          plataforma
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Role */}
        <div className="space-y-2">
          <Label>Tipo Actual</Label>
          <div className="flex items-center space-x-2">
            <Badge
              className={
                roleOptions.find((r) => r.value === profile.role)?.color
              }
            >
              {roleOptions.find((r) => r.value === profile.role)?.label}
            </Badge>
            <span className="text-sm text-gray-600">
              {roleOptions.find((r) => r.value === profile.role)?.description}
            </span>
          </div>
        </div>

        {/* Role Selection */}
        <div className="space-y-4">
          <Label>Seleccionar Nuevo Tipo</Label>
          <Select value={selectedRole} onValueChange={handleRoleSelect}>
            <SelectTrigger>
              <SelectValue placeholder="Selecciona un tipo de usuario" />
            </SelectTrigger>
            <SelectContent>
              {roleOptions.map((role) => (
                <SelectItem key={role.value} value={role.value}>
                  <div className="flex items-center space-x-2">
                    <role.icon className="w-4 h-4" />
                    <span>{role.label}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Role Descriptions */}
        <div className="space-y-3">
          {roleOptions.map((role) => (
            <div
              key={role.value}
              className={`p-3 rounded-lg border transition-colors ${
                selectedRole === role.value
                  ? 'border-blue-200 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-3">
                <role.icon className="w-5 h-5 text-gray-600" />
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-medium">{role.label}</h4>
                    {selectedRole === role.value && (
                      <CheckCircle className="w-4 h-4 text-blue-600" />
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    {role.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Error Message */}
        {error && (
          <div className="flex items-center space-x-2 text-sm text-red-600 bg-red-50 p-3 rounded-md">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="flex items-center space-x-2 text-sm text-green-600 bg-green-50 p-3 rounded-md">
            <CheckCircle className="w-4 h-4" />
            <span>
              Tipo de usuario actualizado correctamente. Recargando...
            </span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end space-x-3">
          <Button
            onClick={handleRoleChange}
            disabled={loading || selectedRole === profile.role}
            className="min-w-[120px]"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Guardando...
              </>
            ) : (
              'Guardar Cambios'
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
