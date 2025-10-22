'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/hooks/useAuth'
import { useProjects } from '@/hooks/useProjects'
import { Upload, X, FileText, Loader2, AlertCircle } from 'lucide-react'

interface ProjectFormProps {
  project?: any
  isEditing?: boolean
}

export function ProjectForm({ project, isEditing = false }: ProjectFormProps) {
  const [formData, setFormData] = useState({
    title: project?.title || '',
    description: project?.description || '',
    brandName: project?.brand_name || '',
    brandDescription: project?.brand_description || '',
    targetAudience: project?.target_audience || '',
    hasStyleGuide: project?.has_style_guide || 'no',
    styleGuideDescription: project?.style_guide_description || '',
  })
  const [files, setFiles] = useState<File[]>([])
  const [uploadedFiles, setUploadedFiles] = useState<string[]>(
    project?.files || []
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dragActive, setDragActive] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const { profile } = useAuth()
  const { createProject, updateProject, uploadFile } = useProjects()
  const router = useRouter()

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleFileSelect = (selectedFiles: FileList | null) => {
    if (!selectedFiles) return

    const newFiles = Array.from(selectedFiles)
    setFiles((prev) => [...prev, ...newFiles])
  }

  const handleFileRemove = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const handleUploadedFileRemove = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Upload new files
      const uploadedUrls: string[] = []
      for (const file of files) {
        console.log('Uploading file:', file.name)
        const { url, error } = await uploadFile(file, project?.id || 'temp')
        if (error) {
          console.error('File upload error:', error)
          throw new Error(`Error uploading file ${file.name}: ${error}`)
        }
        if (url) {
          console.log('File uploaded successfully:', url)
          uploadedUrls.push(url)
        }
      }

      const allFiles = [...uploadedFiles, ...uploadedUrls]

      if (isEditing && project) {
        // Update existing project
        const { data, error } = await updateProject(project.id, {
          title: formData.title,
          description: formData.description,
          files: allFiles,
        })

        if (error) {
          throw new Error(error)
        }
      } else {
        // Create new project
        if (!profile) {
          throw new Error('Usuario no autenticado')
        }

        const { data, error } = await createProject({
          title: formData.title,
          description: formData.description,
          brand_name: formData.brandName,
          brand_description: formData.brandDescription,
          target_audience: formData.targetAudience,
          has_style_guide: formData.hasStyleGuide,
          style_guide_description: formData.styleGuideDescription,
          files: allFiles,
          created_by: profile.id,
        })

        if (error) {
          throw new Error(error)
        }
      }

      router.push('/dashboard')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error al guardar el proyecto'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>
          {isEditing ? 'Editar Proyecto' : 'Crear Nuevo Proyecto'}
        </CardTitle>
        <CardDescription>
          {isEditing
            ? 'Modifica los detalles de tu proyecto'
            : 'Completa la información de tu nuevo proyecto de diseño'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Project Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Título del Proyecto *</Label>
            <Input
              id="title"
              type="text"
              placeholder="Ej: Rediseño de logo para startup"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              required
              disabled={loading}
            />
          </div>

          {/* Brand Name */}
          <div className="space-y-2">
            <Label htmlFor="brandName">Nombre de la Marca *</Label>
            <Input
              id="brandName"
              type="text"
              placeholder="Nombre de la marca"
              value={formData.brandName}
              onChange={(e) => handleInputChange('brandName', e.target.value)}
              required
              disabled={loading}
            />
          </div>

          {/* Brand Description */}
          <div className="space-y-2">
            <Label htmlFor="brandDescription">Háblanos de tu marca *</Label>
            <p className="text-sm text-gray-600">
              Proporciona una visión rápida de tu negocio: nombre, sector,
              presencia online (web/redes sociales), estilo general, objetivo
              principal y propuesta de valor.
            </p>
            <Textarea
              id="brandDescription"
              placeholder="Ejemplo: Verde Consciente es una plataforma de e-commerce de productos sostenibles y ecológicos..."
              value={formData.brandDescription}
              onChange={(e) =>
                handleInputChange('brandDescription', e.target.value)
              }
              required
              disabled={loading}
              rows={6}
            />
          </div>

          {/* Target Audience */}
          <div className="space-y-2">
            <Label htmlFor="targetAudience">
              ¿Cuál es el público objetivo de tu marca? *
            </Label>
            <p className="text-sm text-gray-600">
              Ayúdanos a entender a tu audiencia: edad, intereses, necesidades,
              preocupaciones y motivaciones. Conocerlos es clave para un diseño
              efectivo.
            </p>
            <Textarea
              id="targetAudience"
              placeholder="Ejemplo: Emprendedoras de unos 30-45 años que tienen sus propias marcas de productos artesanales y sostenibles..."
              value={formData.targetAudience}
              onChange={(e) =>
                handleInputChange('targetAudience', e.target.value)
              }
              required
              disabled={loading}
              rows={6}
            />
          </div>

          {/* Style Guide Question */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>¿Tienes guía de estilo o manual de marca? *</Label>
              <p className="text-sm text-gray-600">
                Cuéntanos si ya tienes definidas tus "reglas del juego" visuales
                (logo, colores, tipografía, etc). ¡Así aseguramos que este nuevo
                diseño encaje perfecto con tu marca!
              </p>
            </div>

            <div className="space-y-3">
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="radio"
                  name="hasStyleGuide"
                  value="yes"
                  checked={formData.hasStyleGuide === 'yes'}
                  onChange={(e) =>
                    handleInputChange('hasStyleGuide', e.target.value)
                  }
                  disabled={loading}
                  className="w-4 h-4"
                />
                <span className="text-sm">
                  Sí, tenemos manual y toda la marca está muy bien estructurada.
                </span>
              </label>

              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="radio"
                  name="hasStyleGuide"
                  value="partial"
                  checked={formData.hasStyleGuide === 'partial'}
                  onChange={(e) =>
                    handleInputChange('hasStyleGuide', e.target.value)
                  }
                  disabled={loading}
                  className="w-4 h-4"
                />
                <span className="text-sm">
                  Parcialmente, contamos con algunos elementos (como el logo,
                  tipografías, colores, etc.).
                </span>
              </label>

              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="radio"
                  name="hasStyleGuide"
                  value="no"
                  checked={formData.hasStyleGuide === 'no'}
                  onChange={(e) =>
                    handleInputChange('hasStyleGuide', e.target.value)
                  }
                  disabled={loading}
                  className="w-4 h-4"
                />
                <span className="text-sm">
                  No, usemos solo la información que proporcionaré más adelante
                  en la solicitud.
                </span>
              </label>
            </div>
          </div>

          {/* Style Guide Description */}
          {formData.hasStyleGuide !== 'no' && (
            <div className="space-y-2">
              <Label htmlFor="styleGuideDescription">
                Describe tu guía de estilo
              </Label>
              <Textarea
                id="styleGuideDescription"
                placeholder="Describe los elementos de marca que ya tienes: colores, tipografías, logo, etc."
                value={formData.styleGuideDescription}
                onChange={(e) =>
                  handleInputChange('styleGuideDescription', e.target.value)
                }
                disabled={loading}
                rows={4}
              />
            </div>
          )}

          {/* Project Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Descripción del Proyecto *</Label>
            <Textarea
              id="description"
              placeholder="Describe los detalles específicos del proyecto, objetivos, requisitos técnicos, etc."
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              required
              disabled={loading}
              rows={4}
            />
          </div>

          {/* File upload section */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>
                Sube aquí tu guía de estilo, logo(s) y otros elementos de marca
              </Label>
              <p className="text-sm text-gray-600">
                Comparte tu Brandbook, logotipo, guías de estilo, paletas de
                colores, tipografías, etc. Idealmente en formato vectorial (.ai,
                .eps, .svg), pero también aceptamos PDF, PNG y JPG. Si tienes
                muchos archivos, súbelos todos en un solo .zip.
              </p>
            </div>

            {/* Upload area */}
            <div
              className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                dragActive
                  ? 'border-blue-400 bg-blue-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600 mb-2 font-medium">
                Arrastra archivos aquí o haz clic para seleccionar
              </p>
              <p className="text-xs text-gray-500">
                Puedes seleccionar múltiples archivos a la vez
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
              >
                Seleccionar Archivos
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files)}
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.svg,.ai,.psd,.fig,.sketch"
              />
            </div>

            {/* Selected files */}
            {files.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  Archivos seleccionados:
                </Label>
                <div className="space-y-2">
                  {files.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-gray-50 p-2 rounded"
                    >
                      <div className="flex items-center space-x-2">
                        <FileText className="w-4 h-4 text-gray-500" />
                        <span className="text-sm">{file.name}</span>
                        <Badge variant="outline" className="text-xs">
                          {(file.size / 1024 / 1024).toFixed(1)} MB
                        </Badge>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleFileRemove(index)}
                        disabled={loading}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Existing files (for editing) */}
            {uploadedFiles.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  Archivos existentes:
                </Label>
                <div className="space-y-2">
                  {uploadedFiles.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-blue-50 p-2 rounded"
                    >
                      <div className="flex items-center space-x-2">
                        <FileText className="w-4 h-4 text-blue-500" />
                        <span className="text-sm">Archivo {index + 1}</span>
                        <Badge variant="outline" className="text-xs">
                          Subido
                        </Badge>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleUploadedFileRemove(index)}
                        disabled={loading}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="flex items-center space-x-2 text-sm text-red-600 bg-red-50 p-3 rounded-md">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex justify-end space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEditing ? 'Guardando...' : 'Creando...'}
                </>
              ) : isEditing ? (
                'Guardar Cambios'
              ) : (
                'Crear Proyecto'
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
