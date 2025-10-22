'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ProjectForm } from '@/components/projects/ProjectForm'
import { useAuth } from '@/hooks/useAuth'
import { useProjects } from '@/hooks/useProjects'
import { Loader2 } from 'lucide-react'

export default function EditProjectPage({
  params,
}: {
  params: { id: string }
}) {
  const [project, setProject] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const { user, profile, loading: authLoading, canEditProject } = useAuth()
  const { fetchProject } = useProjects()
  const router = useRouter()

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (user && profile) {
      fetchProjectData()
    }
  }, [user, profile, params.id])

  const fetchProjectData = async () => {
    try {
      setLoading(true)

      const { data, error } = await fetchProject(params.id)

      if (error) {
        console.error('Error fetching project:', error)
        router.push('/projects')
        return
      }

      if (data) {
        setProject(data)
      }
    } catch (err) {
      console.error('Error fetching project:', err)
      router.push('/projects')
    } finally {
      setLoading(false)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Cargando proyecto...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!user || !profile || !project) {
    return null
  }

  if (!canEditProject(project)) {
    router.push('/projects')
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
                Editar Proyecto
              </h1>
              <p className="text-gray-600">
                Modifica los detalles de tu proyecto
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ProjectForm project={project} isEditing={true} />
      </div>
    </div>
  )
}
