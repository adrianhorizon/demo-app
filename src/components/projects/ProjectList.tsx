'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuth } from '@/hooks/useAuth'
import { useProjects } from '@/hooks/useProjects'
import {
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  UserPlus,
  FileText,
  Calendar,
  User,
} from 'lucide-react'

interface ProjectListProps {
  projects: any[]
  loading: boolean
  onDelete: (id: string) => void
  onAssign?: (id: string) => void
}

export function ProjectList({
  projects,
  loading,
  onDelete,
  onAssign,
}: ProjectListProps) {
  const { profile, canEditProject, canDeleteProject, canAssignProject } =
    useAuth()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  console.log(
    'ProjectList render - projects:',
    projects.length,
    'loading:',
    loading
  )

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

  const handleDelete = async (id: string) => {
    if (
      window.confirm('¿Estás seguro de que quieres eliminar este proyecto?')
    ) {
      setDeletingId(id)
      await onDelete(id)
      setDeletingId(null)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="space-y-3">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/4"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (projects.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No hay proyectos
          </h3>
          <p className="text-gray-600 mb-4">
            {profile?.role === 'marca'
              ? 'Crea tu primer proyecto para comenzar'
              : 'No tienes proyectos asignados aún'}
          </p>
          {profile?.role === 'marca' && (
            <Link href="/projects/new">
              <Button>Crear Proyecto</Button>
            </Link>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {projects.map((project) => (
        <Card key={project.id} className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <CardTitle className="text-lg">{project.title}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {project.description}
                </CardDescription>
              </div>

              <div className="flex items-center space-x-2">
                <Badge className={getStatusColor(project.status)}>
                  {getStatusLabel(project.status)}
                </Badge>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                    <DropdownMenuSeparator />

                    <DropdownMenuItem asChild>
                      <Link href={`/projects/${project.id}`}>
                        <Eye className="mr-2 h-4 w-4" />
                        Ver detalles
                      </Link>
                    </DropdownMenuItem>

                    {canEditProject(project) && (
                      <DropdownMenuItem asChild>
                        <Link href={`/projects/${project.id}/edit`}>
                          <Edit className="mr-2 h-4 w-4" />
                          Editar
                        </Link>
                      </DropdownMenuItem>
                    )}

                    {canAssignProject() && !project.assigned_to && (
                      <DropdownMenuItem onClick={() => onAssign?.(project.id)}>
                        <UserPlus className="mr-2 h-4 w-4" />
                        Asignar diseñador
                      </DropdownMenuItem>
                    )}

                    {canDeleteProject(project) && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => handleDelete(project.id)}
                          className="text-red-600"
                          disabled={deletingId === project.id}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          {deletingId === project.id
                            ? 'Eliminando...'
                            : 'Eliminar'}
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-0">
            <div className="flex items-center justify-between text-sm text-gray-600">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4" />
                  <span>
                    Creado por: {project.created_by_profile?.full_name}
                  </span>
                </div>

                {project.assigned_to_profile && (
                  <div className="flex items-center space-x-2">
                    <User className="h-4 w-4" />
                    <span>
                      Asignado a: {project.assigned_to_profile.full_name}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4" />
                <span>{formatDate(project.created_at)}</span>
              </div>
            </div>

            {project.files && project.files.length > 0 && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <p className="text-sm text-gray-600 mb-2">
                  Archivos adjuntos ({project.files.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {project.files
                    .slice(0, 3)
                    .map((file: string, index: number) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        Archivo {index + 1}
                      </Badge>
                    ))}
                  {project.files.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{project.files.length - 3} más
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
