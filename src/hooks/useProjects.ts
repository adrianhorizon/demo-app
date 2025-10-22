'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase, Project, Profile } from '@/lib/supabase'

interface ProjectWithDetails extends Project {
  created_by_profile: Profile
  assigned_to_profile: Profile | null
}

export function useProjects() {
  const [projects, setProjects] = useState<ProjectWithDetails[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [initialLoad, setInitialLoad] = useState(true)
  const [isFetching, setIsFetching] = useState(false)

  const fetchProjects = async () => {
    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase
        .from('projects')
        .select(`
          *,
          created_by_profile:profiles!projects_created_by_fkey(*),
          assigned_to_profile:profiles!projects_assigned_to_fkey(*)
        `)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Supabase error:', error)
        throw error
      }

      setProjects(data || [])
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error fetching projects'
      setError(errorMessage)
      console.error('Error fetching projects:', JSON.stringify(err, null, 2))
    } finally {
      setLoading(false)
    }
  }

  const fetchUserProjects = useCallback(async (userId: string, role: string) => {
    if (isFetching) {
      console.log('Already fetching projects, skipping...')
      return
    }

    try {
      console.log('Fetching projects for user:', userId, 'role:', role)
      setIsFetching(true)
      setLoading(true)
      setError(null)
      setInitialLoad(false)

      let query = supabase
        .from('projects')
        .select(`
          *,
          created_by_profile:profiles!projects_created_by_fkey(*),
          assigned_to_profile:profiles!projects_assigned_to_fkey(*)
        `)

      // Filter based on role
      if (role === 'admin') {
        // Admin can see all projects
        query = query
      } else if (role === 'marca') {
        // Marca can see their own projects
        query = query.eq('created_by', userId)
      } else if (role === 'disenador') {
        // Diseñador can see assigned projects
        query = query.eq('assigned_to', userId)
      }

      const { data, error } = await query.order('created_at', { ascending: false })

      if (error) {
        console.error('Projects query error:', error)
        throw error
      }

      console.log('Projects fetched:', data?.length || 0)
      setProjects(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error fetching projects')
      console.error('Error fetching projects:', JSON.stringify(err, null, 2))
    } finally {
      setLoading(false)
      setIsFetching(false)
    }
  }, [isFetching])

  const createProject = async (projectData: {
    title: string
    description: string
    brand_name?: string
    brand_description?: string
    target_audience?: string
    has_style_guide?: string
    style_guide_description?: string
    files: string[]
    created_by: string
  }) => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .insert({
          ...projectData,
          status: 'pending'
        })
        .select()
        .single()

      if (error) throw error

      // Refresh projects list
      await fetchProjects()
      return { data, error: null }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error creating project'
      setError(errorMessage)
      return { data: null, error: errorMessage }
    }
  }

  const updateProject = async (id: string, updates: Partial<Project>) => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      // Refresh projects list
      await fetchProjects()
      return { data, error: null }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error updating project'
      setError(errorMessage)
      return { data: null, error: errorMessage }
    }
  }

  const deleteProject = async (id: string) => {
    try {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id)

      if (error) throw error

      // Refresh projects list
      await fetchProjects()
      return { error: null }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error deleting project'
      setError(errorMessage)
      return { error: errorMessage }
    }
  }

  const assignProject = async (projectId: string, designerId: string) => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .update({
          assigned_to: designerId,
          status: 'in_progress',
          updated_at: new Date().toISOString()
        })
        .eq('id', projectId)
        .select()
        .single()

      if (error) throw error

      // Refresh projects list
      await fetchProjects()
      return { data, error: null }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error assigning project'
      setError(errorMessage)
      return { data: null, error: errorMessage }
    }
  }

  const fetchProject = async (id: string) => {
    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase
        .from('projects')
        .select(`
          *,
          created_by_profile:profiles!projects_created_by_fkey(*),
          assigned_to_profile:profiles!projects_assigned_to_fkey(*)
        `)
        .eq('id', id)
        .single()

      if (error) {
        console.error('Supabase error:', error)
        throw error
      }

      return { data, error: null }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error fetching project'
      setError(errorMessage)
      console.error('Error fetching project:', JSON.stringify(err, null, 2))
      return { data: null, error: errorMessage }
    } finally {
      setLoading(false)
    }
  }

  const uploadFile = async (file: File, projectId: string) => {
    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${projectId}/${Date.now()}.${fileExt}`
      
      console.log('Uploading file:', fileName)
      
      const { data, error } = await supabase.storage
        .from('project-files')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (error) {
        console.error('Storage upload error:', error)
        throw error
      }

      console.log('File uploaded successfully:', data)

      const { data: { publicUrl } } = supabase.storage
        .from('project-files')
        .getPublicUrl(fileName)

      return { url: publicUrl, error: null }
    } catch (err) {
      console.error('Upload error:', err)
      const errorMessage = err instanceof Error ? err.message : 'Error uploading file'
      return { url: null, error: errorMessage }
    }
  }

  // Remove automatic fetch - let components control when to fetch
  // useEffect(() => {
  //   fetchProjects()
  // }, [])

  return {
    projects,
    loading,
    error,
    initialLoad,
    isFetching,
    fetchProjects,
    fetchUserProjects,
    fetchProject,
    createProject,
    updateProject,
    deleteProject,
    assignProject,
    uploadFile
  }
}