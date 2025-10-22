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
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { useProjects } from '@/hooks/useProjects'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { LogoutButton } from '@/components/auth/LogoutButton'
import {
  Plus,
  Briefcase,
  Users,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
} from 'lucide-react'

export default function DashboardPage() {
  const { user, profile, loading: authLoading, signOut } = useAuth()
  const {
    projects,
    loading: projectsLoading,
    initialLoad,
    fetchUserProjects,
  } = useProjects()
  const router = useRouter()

  useEffect(() => {
    if (user && profile && initialLoad) {
      console.log('Fetching user projects from dashboard...')
      fetchUserProjects(profile.id, profile.role)
    }
  }, [user, profile, initialLoad])

  if (authLoading || initialLoad) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">
            {authLoading ? 'Cargando dashboard...' : 'Cargando proyectos...'}
          </p>
        </div>
      </div>
    )
  }

  if (!user || !profile) {
    return null
  }

  // Calculate stats
  const stats = {
    total: projects.length,
    pending: projects.filter((p) => p.status === 'pending').length,
    inProgress: projects.filter((p) => p.status === 'in_progress').length,
    completed: projects.filter((p) => p.status === 'completed').length,
  }

  const getRoleWelcomeMessage = (role: string) => {
    switch (role) {
      case 'admin':
        return 'Supervisa y gestiona todos los proyectos de la plataforma'
      case 'marca':
        return 'Gestiona tus proyectos de diseño y conecta con diseñadores'
      case 'disenador':
        return 'Revisa los proyectos asignados y actualiza su progreso'
      default:
        return 'Bienvenido a tu dashboard'
    }
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin':
        return <Users className="w-6 h-6" />
      case 'marca':
        return <Briefcase className="w-6 h-6" />
      case 'disenador':
        return <TrendingUp className="w-6 h-6" />
      default:
        return <Briefcase className="w-6 h-6" />
    }
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {getRoleIcon(profile.role)}
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    ¡Hola, {profile.full_name}!
                  </h1>
                  <p className="text-gray-600">
                    {getRoleWelcomeMessage(profile.role)}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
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
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push('/settings')}
                >
                  {profile.role === 'admin'
                    ? 'Cambiar de Admin'
                    : 'Cambiar Rol'}
                </Button>
              </div>
              <div className="flex items-center space-x-4">
                <LogoutButton />
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Proyectos
                </CardTitle>
                <Briefcase className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.total}</div>
                <p className="text-xs text-muted-foreground">
                  {profile.role === 'admin'
                    ? 'En toda la plataforma'
                    : 'En tu cuenta'}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Pendientes
                </CardTitle>
                <Clock className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">
                  {stats.pending}
                </div>
                <p className="text-xs text-muted-foreground">
                  Esperando asignación
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  En Progreso
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">
                  {stats.inProgress}
                </div>
                <p className="text-xs text-muted-foreground">
                  Trabajando activamente
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Completados
                </CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {stats.completed}
                </div>
                <p className="text-xs text-muted-foreground">
                  Proyectos finalizados
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Acciones Rápidas</CardTitle>
              <CardDescription>
                Gestiona tus proyectos de manera eficiente
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                {(profile.role === 'marca' || profile.role === 'admin') && (
                  <Button onClick={() => router.push('/projects/new')}>
                    <Plus className="w-4 h-4 mr-2" />
                    Crear Nuevo Proyecto
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={() => router.push('/projects')}
                >
                  <Briefcase className="w-4 h-4 mr-2" />
                  Ver Todos los Proyectos
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Recent Projects */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>
                    {profile.role === 'admin'
                      ? 'Todos los Proyectos'
                      : 'Mis Proyectos'}
                  </CardTitle>
                  <CardDescription>
                    {profile.role === 'admin'
                      ? 'Gestiona todos los proyectos de la plataforma'
                      : 'Revisa el estado de tus proyectos'}
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  onClick={() => router.push('/projects')}
                >
                  Ver Todos
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {projectsLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-20 bg-gray-200 rounded"></div>
                    </div>
                  ))}
                </div>
              ) : projects.length === 0 ? (
                <div className="text-center py-8">
                  <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    No hay proyectos
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {profile.role === 'marca'
                      ? 'Crea tu primer proyecto para comenzar'
                      : 'No tienes proyectos asignados aún'}
                  </p>
                  {profile.role === 'marca' && (
                    <Button onClick={() => router.push('/projects/new')}>
                      Crear Proyecto
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {projects.slice(0, 5).map((project) => (
                    <div
                      key={project.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div>
                        <h3 className="font-medium">{project.title}</h3>
                        <p className="text-sm text-gray-600">
                          {project.description}
                        </p>
                      </div>
                      <Badge
                        className={
                          project.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : project.status === 'in_progress'
                              ? 'bg-blue-100 text-blue-800'
                              : project.status === 'completed'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                        }
                      >
                        {project.status === 'pending'
                          ? 'Pendiente'
                          : project.status === 'in_progress'
                            ? 'En Progreso'
                            : project.status === 'completed'
                              ? 'Completado'
                              : 'Cancelado'}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  )
}
