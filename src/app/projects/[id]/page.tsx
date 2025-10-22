'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useAuth } from '@/hooks/useAuth'
import { useProjects } from '@/hooks/useProjects'
import {
  ArrowLeft,
  Edit,
  Trash2,
  UserPlus,
  Download,
  FileText,
  Calendar,
  User,
  Loader2,
  AlertCircle,
} from 'lucide-react'

export default function ProjectDetailsPage({
  params,
}: {
  params: { id: string }
}) {
  const [project, setProject] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const { user, profile, canEditProject, canDeleteProject, canAssignProject } =
    useAuth()
  const { deleteProject, fetchProject } = useProjects()
  const router = useRouter()

  useEffect(() => {
    if (!user) {
      router.push('/')
    }
  }, [user, router])

  useEffect(() => {
    if (user && profile) {
      fetchProjectData()
    }
  }, [user, profile, params.id])

  const fetchProjectData = async () => {
    try {
      setLoading(true)
      setError('')

      const { data, error } = await fetchProject(params.id)

      if (error) {
        setError(error)
        return
      }

      if (data) {
        setProject(data)
      }
    } catch (err) {
      setError('Error al cargar el proyecto')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (
      window.confirm('¿Estás seguro de que quieres eliminar este proyecto?')
    ) {
      await deleteProject(project.id)
      router.push('/projects')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'in_progress':
        return 'bg-blue-100 text-blue-800'
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pendiente'
      case 'in_progress':
        return 'En Progreso'
      case 'completed':
        return 'Completado'
      case 'cancelled':
        return 'Cancelado'
      default:
        return status
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Cargando proyecto...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="p-6 text-center">
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Error al cargar el proyecto
              </h3>
              <p className="text-gray-600 mb-4">{error}</p>
              <Button onClick={() => router.back()}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="p-6 text-center">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Proyecto no encontrado
              </h3>
              <p className="text-gray-600 mb-4">
                El proyecto que buscas no existe o no tienes permisos para
                verlo.
              </p>
              <Button onClick={() => router.push('/projects')}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Ver todos los proyectos
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => router.back()}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>

            <div className="flex items-center space-x-2">
              {canEditProject(project) && (
                <Button
                  variant="outline"
                  onClick={() => router.push(`/projects/${project.id}/edit`)}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Editar
                </Button>
              )}

              {canAssignProject() && !project.assigned_to && (
                <Button variant="outline">
                  <UserPlus className="w-4 h-4 mr-2" />
                  Asignar Diseñador
                </Button>
              )}

              {canDeleteProject(project) && (
                <Button variant="destructive" onClick={handleDelete}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Eliminar
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Project Details */}
        <div className="space-y-6">
          {/* Main Info */}
          <Card>
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="space-y-2">
                  <h1 className="text-2xl font-bold text-gray-900">
                    {project.title}
                  </h1>
                  <p className="text-gray-600">{project.description}</p>
                </div>
                <Badge className={getStatusColor(project.status)}>
                  {getStatusLabel(project.status)}
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <User className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Creado por
                      </p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Avatar className="w-6 h-6">
                          <AvatarImage
                            src={project.created_by_profile?.avatar_url}
                          />
                          <AvatarFallback>
                            {project.created_by_profile?.full_name?.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm text-gray-600">
                          {project.created_by_profile?.full_name}
                        </span>
                      </div>
                    </div>
                  </div>

                  {project.assigned_to_profile && (
                    <div className="flex items-center space-x-3">
                      <User className="w-5 h-5 text-gray-500" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          Asignado a
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Avatar className="w-6 h-6">
                            <AvatarImage
                              src={project.assigned_to_profile?.avatar_url}
                            />
                            <AvatarFallback>
                              {project.assigned_to_profile?.full_name?.charAt(
                                0
                              )}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm text-gray-600">
                            {project.assigned_to_profile?.full_name}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Creado
                      </p>
                      <p className="text-sm text-gray-600">
                        {formatDate(project.created_at)}
                      </p>
                    </div>
                  </div>

                  {project.updated_at !== project.created_at && (
                    <div className="flex items-center space-x-3">
                      <Calendar className="w-5 h-5 text-gray-500" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          Última actualización
                        </p>
                        <p className="text-sm text-gray-600">
                          {formatDate(project.updated_at)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>

          {/* Files Section */}
          {project.files && project.files.length > 0 && (
            <Card>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Archivos Adjuntos
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  {project.files.length} archivo
                  {project.files.length !== 1 ? 's' : ''} adjunto
                  {project.files.length !== 1 ? 's' : ''}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {project.files.map((file: string, index: number) => (
                    <div
                      key={index}
                      className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50"
                    >
                      <FileText className="w-5 h-5 text-gray-500" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          Archivo {index + 1}
                        </p>
                        <p className="text-xs text-gray-500">
                          {file.split('/').pop()}
                        </p>
                      </div>
                      <Button size="sm" variant="ghost">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
