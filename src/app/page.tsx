'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { LoginForm } from '@/components/auth/LoginForm'
import { RegisterForm } from '@/components/auth/RegisterForm'
import { useAuth } from '@/hooks/useAuth'
import { Loader2, Sparkles } from 'lucide-react'

export default function HomePage() {
  const [isLogin, setIsLogin] = useState(true)
  const { user, profile, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (user && !loading) {
      // Check if email is verified
      if (!user.email_confirmed_at) {
        router.push('/verify-email')
        return
      }

      if (profile) {
        // Check if user has just registered (created_at is recent)
        const createdAt = new Date(profile.created_at)
        const now = new Date()
        const timeDiff = now.getTime() - createdAt.getTime()
        const hoursDiff = timeDiff / (1000 * 3600)

        // If user was created less than 1 hour ago, redirect to welcome page
        if (hoursDiff < 1) {
          router.push('/welcome')
        } else {
          // All verified users go to dashboard
          router.push('/dashboard')
        }
      }
    }
  }, [user, profile, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    )
  }

  if (user) {
    return null // Will redirect to dashboard
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Bienvenido a la Plataforma
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Sistema de gestión de proyectos con roles diferenciados
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 items-start">
            {/* Left side - Features */}
            <div className="space-y-8">
              <Card className="p-6">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Roles del Sistema
                </h2>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">Marca</h3>
                      <p className="text-sm text-gray-600">
                        Puede crear y gestionar proyectos de diseño
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">Diseñador</h3>
                      <p className="text-sm text-gray-600">
                        Puede ver proyectos asignados y actualizar su estado
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <div className="w-2 h-2 bg-red-600 rounded-full"></div>
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">
                        Administrador
                      </h3>
                      <p className="text-sm text-gray-600">
                        Puede ver todos los proyectos, asignarlos, editarlos y
                        eliminarlos
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Right side - Auth Forms */}
            <div className="space-y-6">
              {/* Auth Toggle */}
              <div className="flex bg-gray-100 rounded-lg p-1">
                <Button
                  variant={isLogin ? 'default' : 'ghost'}
                  className="flex-1"
                  onClick={() => setIsLogin(true)}
                >
                  Iniciar Sesión
                </Button>
                <Button
                  variant={!isLogin ? 'default' : 'ghost'}
                  className="flex-1"
                  onClick={() => setIsLogin(false)}
                >
                  Registrarse
                </Button>
              </div>

              {/* Auth Form */}
              {isLogin ? <LoginForm /> : <RegisterForm />}
            </div>
          </div>

          {/* Footer */}
          <div className="text-center mt-12 pt-8 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              © 2024 Sistema de Gestión de Proyectos
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
