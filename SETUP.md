# 🚀 Configuración del Proyecto

## 📋 Variables de Entorno Requeridas

Crea un archivo `.env.local` en la raíz del proyecto con las siguientes variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key_aqui
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 🔧 Cómo Obtener las Credenciales de Supabase

1. **Ve a tu proyecto en [supabase.com](https://supabase.com)**
2. **Settings** → **API**
3. **Copia los valores:**
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 🗄️ Base de Datos

Las migraciones ya están aplicadas:

- ✅ Tabla `profiles` creada
- ✅ Tabla `projects` creada
- ✅ RLS deshabilitado temporalmente
- ✅ Storage bucket configurado

## 🚀 Ejecutar el Proyecto

```bash
npm run dev
```

## 🔍 Verificar Configuración

1. **Abre** `http://localhost:3000`
2. **Regístrate** con un nuevo usuario
3. **Verifica** que no hay errores en la consola
4. **Crea un proyecto** para probar la funcionalidad

## ⚠️ Notas Importantes

- **RLS está deshabilitado** temporalmente para desarrollo
- **No uses esto en producción** sin habilitar RLS
- **Verifica** que las variables de entorno estén correctas
