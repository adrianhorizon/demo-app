'use client'

import { useState, useEffect } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase, Profile, UserRole } from '@/lib/supabase'

interface AuthState {
  user: User | null
  profile: Profile | null
  loading: boolean
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    profile: null,
    loading: true
  })

  useEffect(() => {
    let mounted = true
    let isInitialized = false

    // Get initial session
    const getInitialSession = async () => {
      if (isInitialized) return
      isInitialized = true
      
      try {
        console.log('Getting initial session...')
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (!mounted) return
        
        if (error) {
          console.error('Session error:', error)
          setAuthState({ user: null, profile: null, loading: false })
          return
        }
        
        console.log('Session:', session ? 'Found' : 'Not found')
        
        if (session?.user) {
          console.log('User found, fetching profile...')
          await fetchProfile(session.user)
        } else {
          console.log('No user, setting loading to false')
          setAuthState({ user: null, profile: null, loading: false })
        }
      } catch (error) {
        console.error('Error getting initial session:', error)
        if (mounted) {
          setAuthState({ user: null, profile: null, loading: false })
        }
      }
    }

    getInitialSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return
        
        console.log('Auth state change:', event, session ? 'User found' : 'No user')
        
        // Handle all auth events including email verification
        if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
          if (session?.user) {
            // Check if email is verified
            if (session.user.email_confirmed_at) {
              await fetchProfile(session.user)
            } else {
              // User is not verified, set user but no profile
              setAuthState({ user: session.user, profile: null, loading: false })
            }
          } else {
            setAuthState({ user: null, profile: null, loading: false })
          }
        }
      }
    )

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const fetchProfile = async (user: User) => {
    try {
      console.log('Fetching profile for user:', user.id)
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (error) {
        console.error('Error fetching profile:', error)
        
        // If profile doesn't exist, create it
        if (error.code === 'PGRST116') {
          console.log('Profile not found, creating new profile...')
          await createProfile(user)
          return
        }
        
        // Set loading to false even on error to prevent infinite loading
        setAuthState({ user, profile: null, loading: false })
        return
      }

      console.log('Profile found:', profile)
      setAuthState({ user, profile, loading: false })
    } catch (error) {
      console.error('Error fetching profile:', error)
      // Always set loading to false to prevent infinite loading
      setAuthState({ user, profile: null, loading: false })
    }
  }

  const createProfile = async (user: User) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .insert({
          id: user.id,
          email: user.email!,
          full_name: user.user_metadata?.full_name || 'Usuario',
          role: 'admin' // Default role for new users
        })
        .select()
        .single()

      if (error) {
        console.error('Error creating profile:', JSON.stringify(error, null, 2))
        console.error('User data:', JSON.stringify(user, null, 2))
        setAuthState({ user, profile: null, loading: false })
        return
      }

      setAuthState({ user, profile: data, loading: false })
    } catch (error) {
      console.error('Error creating profile (catch):', JSON.stringify(error, null, 2))
      setAuthState({ user, profile: null, loading: false })
    }
  }

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })
    return { data, error }
  }

  const signUp = async (email: string, password: string, fullName: string, role: UserRole) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role: role
        }
      }
    })

    if (data.user && !error) {
      // Create profile
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: data.user.id,
          email: data.user.email!,
          full_name: fullName,
          role: role
        })

      if (profileError) {
        console.error('Error creating profile:', JSON.stringify(profileError, null, 2))
        throw profileError
      }
    }

    return { data, error }
  }

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      
      // Clear auth state immediately
      setAuthState({ user: null, profile: null, loading: false })
      
      return { error }
    } catch (error) {
      console.error('Error signing out:', error)
      // Clear auth state even if there's an error
      setAuthState({ user: null, profile: null, loading: false })
      return { error: error instanceof Error ? error.message : 'Error signing out' }
    }
  }

  const hasRole = (requiredRole: UserRole | UserRole[]) => {
    if (!authState.profile) return false
    
    const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole]
    return roles.includes(authState.profile.role)
  }

  const canCreateProject = () => {
    return hasRole(['admin', 'marca'])
  }

  const canEditProject = (project: any) => {
    if (!authState.profile) return false
    
    // Admin can edit all projects
    if (authState.profile.role === 'admin') return true
    
    // Marca can edit their own projects
    if (authState.profile.role === 'marca' && project.created_by === authState.profile.id) {
      return true
    }
    
    return false
  }

  const canDeleteProject = (project: any) => {
    if (!authState.profile) return false
    
    // Only admin can delete projects
    return authState.profile.role === 'admin'
  }

  const canAssignProject = () => {
    return hasRole('admin')
  }

  const updateProfileRole = async (userId: string, newRole: UserRole) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({ role: newRole, updated_at: new Date().toISOString() })
        .eq('id', userId)
        .select()
        .single()

      if (error) throw error
      
      // Refresh auth state to reflect new role
      if (authState.user) {
        await fetchProfile(authState.user)
      }
      return { data, error: null }
    } catch (error) {
      console.error('Error updating profile role:', error)
      return { data: null, error: error instanceof Error ? error.message : 'Error updating role' }
    }
  }

  return {
    ...authState,
    signIn,
    signUp,
    signOut,
    hasRole,
    canCreateProject,
    canEditProject,
    canDeleteProject,
    canAssignProject,
    updateProfileRole
  }
}