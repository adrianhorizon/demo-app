'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import {
  Mail,
  CheckCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
} from 'lucide-react'

function VerifyEmailContent() {
  const { user, loading: authLoading } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [emailSent, setEmailSent] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    // Check if user is already verified
    if (user && user.email_confirmed_at) {
      router.push('/welcome')
    }
  }, [user, router])

  const handleResendEmail = async () => {
    if (!user?.email) return

    setLoading(true)
    setError('')

    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: user.email,
      })

      if (error) throw error

      setEmailSent(true)
      setSuccess(true)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Error al reenviar el email de verificación'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleCheckVerification = async () => {
    if (!user) return

    setLoading(true)
    setError('')

    try {
      const { data, error } = await supabase.auth.getUser()

      if (error) throw error

      if (data.user?.email_confirmed_at) {
        setSuccess(true)
        setTimeout(() => {
          router.push('/welcome')
        }, 2000)
      } else {
        setError('El email aún no ha sido verificado')
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Error al verificar el estado del email'
      )
    } finally {
      setLoading(false)
    }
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

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-md mx-auto px-4 py-8">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 p-3 rounded-full bg-blue-100">
              <Mail className="w-8 h-8 text-blue-600" />
            </div>
            <CardTitle className="text-2xl">Verifica tu Email</CardTitle>
            <CardDescription>
              Hemos enviado un enlace de verificación a{' '}
              <span className="font-semibold">{user.email}</span>
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {success && (
              <div className="flex items-center space-x-2 text-sm text-green-600 bg-green-50 p-3 rounded-md">
                <CheckCircle className="w-4 h-4" />
                <span>
                  {emailSent
                    ? 'Email de verificación reenviado correctamente'
                    : 'Email verificado correctamente'}
                </span>
              </div>
            )}

            {error && (
              <div className="flex items-center space-x-2 text-sm text-red-600 bg-red-50 p-3 rounded-md">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-4">
              <div className="text-sm text-gray-600">
                <p className="mb-2">
                  <strong>Pasos para verificar tu email:</strong>
                </p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>Revisa tu bandeja de entrada</li>
                  <li>Busca el email de verificación</li>
                  <li>Haz clic en el enlace de verificación</li>
                  <li>Regresa a esta página y haz clic en "Verificar"</li>
                </ol>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={handleCheckVerification}
                  disabled={loading}
                  className="w-full"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verificando...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Verificar Email
                    </>
                  )}
                </Button>

                <Button
                  variant="outline"
                  onClick={handleResendEmail}
                  disabled={loading}
                  className="w-full"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Reenviar Email
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div className="text-center">
              <p className="text-xs text-gray-500">
                ¿No recibiste el email? Revisa tu carpeta de spam o{' '}
                <button
                  onClick={handleResendEmail}
                  className="text-blue-600 hover:underline"
                  disabled={loading}
                >
                  reenvía el email
                </button>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Cargando...</p>
          </div>
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  )
}
