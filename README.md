# Sistema de Gestión CRA - Escuela 📚

Este proyecto es una plataforma integral para la gestión de Centros de Recursos para el Aprendizaje (CRA) en entornos escolares. Su propósito social es democratizar el acceso a la lectura y la cultura, ofreciendo una herramienta robusta pero extremadamente ligera, diseñada específicamente para funcionar en **hardware antiguo** y garantizando la **máxima accesibilidad (A11y)** para encargados con movilidad reducida.

---

## 🚀 Stack Tecnológico

| Tecnología                  | Propósito            | Razón de elección                                                   |
| :---                        | :---                 | :---                                                                |
| **Next.js 15 (App Router)** | Framework Frontend   | SSR para rendimiento óptimo y manejo eficiente de rutas.            |
| **Supabase (BaaS)**         | Base de Datos y Auth | PostgreSQL escalable y gestión de sesiones sin servidores complejos.|
| **Tailwind CSS**            | Estilizado UI        | Diseño rápido, sin peso extra de librerías de componentes masivas.  |
| **Lucide React**            | Iconografía          | Conjunto de iconos ligero y altamente personalizable.               |

---

## 🔄 Flujo del Sistema

El sistema opera bajo un flujo de seguridad estricto y una arquitectura de permisos basada en roles:

1.  **Autenticación:** El usuario ingresa mediante correo y contraseña en el módulo `/login`.
2.  **Verificación de Rol:** El `middleware` de Next.js consulta el perfil del usuario para validar su rol (`admin` o `bibliotecario`).
3.  **Acceso a Módulos:**
    *   **Inventario:** Gestión completa de libros, stock y ubicaciones.
    *   **Socios:** Administración de alumnos, profesores.
    *   **Préstamos:** Registro y control de fechas de devolución.

---

## 🛠️ Guía de Inicio Rápido

Sigue estos pasos para levantar el entorno de desarrollo local:

1.  **Clonar el repositorio:**
    ```bash
    git clone [url-del-repositorio]
    cd CRA---Escuela
    ```

2.  **Instalar dependencias:**
    ```bash
    npm install
    ```
    En Windows (PowerShell), si te aparece el error de `npm.ps1` (scripts deshabilitados), usa:
    ```powershell
    npm.cmd install
    ```
    Alternativa (habilitar scripts solo para tu usuario):
    ```powershell
    Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
    ```

3.  **Configurar variables de entorno:**
    Crea un archivo `.env.local` en la raíz del proyecto con las siguientes llaves (solicítalas al Lead Dev):
    ```env
    NEXT_PUBLIC_SUPABASE_URL=tu_url_de_supabase
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=tu_anon_key_de_supabase
    ```

4.  **Ejecutar en desarrollo:**
    ```bash
    npm run dev
    ```

---

## 🛠️ Guía de Contribución y Git Flow

Para mantener la integridad del código y facilitar la colaboración, todos los desarrolladores deben seguir este flujo de trabajo:

### 1. Ramas Principales

*   **`main`**: Código de producción (desplegado en servidor). **Solo el Líder Técnico** realiza merges aquí.
*   **`develop`**: Rama de integración. Todos los desarrolladores deben partir desde aquí.

### 2. Flujo de Trabajo (Comandos)

1.  **Iniciar una tarea:** Asegúrate de estar en `develop` y tener lo último:
    ```bash
    git checkout develop
    git pull origin develop
    ```
2.  **Crear tu rama de tarea:** Usa el prefijo `feature/` seguido de un nombre descriptivo:
    ```bash
    git checkout -b feature/nombre-de-tu-tarea
    ```
3.  **Subir cambios:** Al terminar, sube tu rama al repositorio:
    ```bash
    git push -u origin feature/nombre-de-tu-tarea
    ```
4.  **Pull Request (PR):** Abre un PR desde tu rama hacia `develop` para revisión del Líder Técnico.

### 3. Estándares de Código

*   **Entorno:** El proyecto utiliza **Node.js 24 LTS**. Asegúrate de usar la versión correcta.
    ```bash
    node -v
    ```
*   **Seguridad:** Jamás subas el archivo `.env`. Solicita las credenciales de Supabase directamente al Líder Técnico.
*   **Validación:** Antes de abrir un PR, es obligatorio verificar que el proyecto compile correctamente:
    ```bash
    npm run build
    ```
    Si el build falla, el PR no será revisado.

---

## 📂 Arquitectura de Carpetas

El proyecto sigue una separación de responsabilidades clara para facilitar el mantenimiento a largo plazo:

*   **`src/services/`**: Capa lógica de comunicación. Aquí reside la "inteligencia" que habla con Supabase (ej: `librosService.js`).
*   **`src/components/`**: Componentes de UI modulares. Priorizan elementos nativos de HTML y Tailwind para ser accesibles.
*   **`src/lib/`**: Configuraciones base y utilidades compartidas.
*   **`src/app/`**: Rutas y vistas principales del sistema utilizando el App Router de Next.js.

---

### ✅ Sugerencias (Lo que SÍ hacer)
*   **Componentes de Servidor (RSC):** Úsalos por defecto para reducir la carga de JavaScript en el navegador del cliente.
*   **Touch Targets:** Todo botón o elemento interactivo debe tener un tamaño mínimo de **44x44px** para facilitar su uso a personas con movilidad reducida.
*   **Contraste Alto:** Mantener siempre una relación de contraste adecuada para que el texto sea legible en monitores antiguos.

### ❌ Evitar (Lo que NO hacer)
*   **Exponer Secretos:** Jamás subas el archivo `.env.local` al repositorio.
*   **Librerías Pesadas:** No instales librerías de UI masivas (como MUI o Bootstrap). Si necesitas un componente, constrúyelo con Tailwind o usa Radix UI.
*   **Saltar Seguridad:** Nunca omitas la verificación de roles en las nuevas rutas; usa el middleware para proteger el acceso.
