# Gestión de Proyectos de Diseño

Una aplicación web moderna para la gestión de proyectos de diseño que conecta marcas con diseñadores talentosos.

## 🚀 Características

- **Autenticación y Autorización**: Sistema de roles (Marca, Admin, Diseñador)
- **Gestión de Proyectos**: CRUD completo con subida de archivos
- **Interfaz Moderna**: Diseño limpio con Tailwind CSS y ShadCN UI
- **Base de Datos**: Supabase para backend y almacenamiento

## 🛠️ Tecnologías

- **Frontend**: Next.js 16, React, TypeScript
- **Styling**: Tailwind CSS, ShadCN UI
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Deployment**: Vercel

## 📋 Roles de Usuario

### Marca

- Crear y gestionar proyectos propios
- Subir archivos y especificaciones
- Ver proyectos asignados

### Administrador

- Ver todos los proyectos
- Asignar proyectos a diseñadores
- Editar y eliminar cualquier proyecto
- Gestionar usuarios

### Diseñador

- Ver proyectos asignados
- Trabajar en proyectos específicos
- No puede editar o eliminar proyectos

## 🔧 Configuración Local

1. **Clonar el repositorio**

```bash
git clone <repository-url>
cd demo-app
```

2. **Instalar dependencias**

```bash
npm install
```

3. **Configurar variables de entorno**

```bash
cp .env.example .env.local
```

Editar `.env.local` con tus credenciales de Supabase:

```
NEXT_PUBLIC_SUPABASE_URL=tu_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_supabase_anon_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

4. **Configurar Supabase**

- Crear un proyecto en [Supabase](https://supabase.com)
- Ejecutar las migraciones SQL en el SQL Editor
- Configurar las políticas RLS

5. **Ejecutar en desarrollo**

```bash
npm run dev
```

## 🌐 Deploy a Vercel

1. **Conectar con GitHub**
   - Subir el código a un repositorio de GitHub
   - Conectar el repositorio con Vercel

2. **Configurar variables de entorno en Vercel**
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_APP_URL`

3. **Deploy automático**
   - Vercel detectará automáticamente que es un proyecto Next.js
   - El deploy se realizará automáticamente

## 📁 Estructura del Proyecto

```
src/
├── app/                    # Páginas de la aplicación
├── components/             # Componentes reutilizables
│   ├── auth/              # Componentes de autenticación
│   ├── layout/            # Componentes de layout
│   ├── projects/          # Componentes de proyectos
│   └── ui/                # Componentes de UI base
├── hooks/                 # Custom hooks
├── lib/                   # Utilidades y configuración
└── types/                 # Definiciones de tipos
```

## 🔐 Seguridad

- Autenticación con Supabase Auth
- Row Level Security (RLS) en PostgreSQL
- Validación de roles en frontend y backend
- Protección de rutas con middleware

## 📱 Responsive Design

- Diseño completamente responsive
- Optimizado para móviles y desktop
- Navegación intuitiva

## 🚀 Próximas Características

- Notificaciones en tiempo real
- Chat entre usuarios
- Sistema de comentarios en proyectos
- Dashboard avanzado con métricas
- Integración con herramientas de diseño

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.
