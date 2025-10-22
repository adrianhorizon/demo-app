'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { CheckCircle, Mail, ArrowRight } from 'lucide-react'

export default function RegisterSuccessPage() {
  const router = useRouter()

  useEffect(() => {
    // Redirect to verify email page after 3 seconds
    const timer = setTimeout(() => {
      router.push('/verify-email')
    }, 3000)

    return () => clearTimeout(timer)
  }, [router])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md mx-auto px-4">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 p-3 rounded-full bg-green-100">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <CardTitle className="text-2xl">
              ¡Cuenta Creada Exitosamente!
            </CardTitle>
            <CardDescription>
              Te redirigiremos al dashboard en unos segundos...
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center space-x-2 text-blue-600">
                <Mail className="w-5 h-5" />
                <span className="font-medium">
                  Verificación de Email Requerida
                </span>
              </div>

              <p className="text-sm text-gray-600">
                Antes de acceder al dashboard, necesitas verificar tu dirección
                de email. Hemos enviado un enlace de verificación a tu correo
                electrónico.
              </p>
            </div>

            <div className="space-y-3">
              <Button
                onClick={() => router.push('/verify-email')}
                className="w-full"
              >
                Verificar Email
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>

              <Button
                variant="outline"
                onClick={() => router.push('/')}
                className="w-full"
              >
                Volver al Inicio
              </Button>
            </div>

            <div className="text-center">
              <p className="text-xs text-gray-500">
                Si no recibiste el email, revisa tu carpeta de spam
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
