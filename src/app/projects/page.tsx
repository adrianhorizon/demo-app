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
import { ProjectList } from '@/components/projects/ProjectList'
import { useAuth } from '@/hooks/useAuth'
import { useProjects } from '@/hooks/useProjects'
import { Plus, Loader2, Home } from 'lucide-react'

export default function ProjectsPage() {
  const { user, profile, loading: authLoading } = useAuth()
  const {
    projects,
    loading: projectsLoading,
    isFetching,
    fetchUserProjects,
    deleteProject,
  } = useProjects()
  const router = useRouter()
  const [initialLoad, setInitialLoad] = useState(true)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (user && profile && !isFetching && initialLoad) {
      fetchUserProjects(profile.id, profile.role).finally(() => {
        setInitialLoad(false)
      })
    }
  }, [user, profile, isFetching, initialLoad])

  const handleDelete = async (id: string) => {
    await deleteProject(id)
  }

  const handleAssign = async (id: string) => {
    // TODO: Implement assign functionality
    console.log('Assign project:', id)
  }

  if (authLoading || initialLoad) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando proyectos...</p>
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
              <h1 className="text-2xl font-bold text-gray-900">Proyectos</h1>
              <p className="text-gray-600">
                {profile.role === 'admin'
                  ? 'Gestiona todos los proyectos de la plataforma'
                  : profile.role === 'marca'
                    ? 'Gestiona tus proyectos de diseño'
                    : 'Revisa los proyectos asignados'}
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                onClick={() => router.push('/dashboard')}
              >
                <Home className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
              {profile.role === 'marca' && (
                <Button onClick={() => router.push('/projects/new')}>
                  <Plus className="w-4 h-4 mr-2" />
                  Nuevo Proyecto
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Projects List */}
        {projects.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>
                    {profile.role === 'admin'
                      ? 'Todos los Proyectos'
                      : 'Mis Proyectos'}
                  </CardTitle>
                  <CardDescription>
                    {projects.length} proyecto{projects.length !== 1 ? 's' : ''}{' '}
                    encontrado{projects.length !== 1 ? 's' : ''}
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push('/dashboard')}
                >
                  <Home className="w-4 h-4 mr-2" />
                  Ir al Dashboard
                </Button>
              </div>
            </CardHeader>
          </Card>
        )}

        <ProjectList
          projects={projects}
          loading={projectsLoading}
          onDelete={handleDelete}
          onAssign={profile.role === 'admin' ? handleAssign : undefined}
        />
      </div>
    </div>
  )
}
