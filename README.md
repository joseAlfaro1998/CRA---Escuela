# 🚀 Sistema de Gestión BiblioCRA - Escuela

<p align="center">
  <strong>Plataforma integral para la administración de Centros de Recursos para el Aprendizaje (CRA)</strong><br>
  <em>Optimizada para la eficiencia operativa, accesibilidad universal y rendimiento en hardware de diversas generaciones.</em>
</p>

---

## 📋 Descripción General

El **Sistema de Gestión BiblioCRA** es una solución tecnológica diseñada para modernizar y simplificar la administración de bibliotecas escolares. Su propósito principal es democratizar el acceso a la cultura y la lectura mediante una herramienta robusta que centraliza el control de inventario, préstamos, finanzas menores y ocupación de espacios. 

El proyecto destaca por su enfoque en la **inclusión (A11y)**, permitiendo que encargados con movilidad reducida operen el sistema con facilidad, y por su **arquitectura ligera**, garantizando fluidez incluso en equipos con recursos limitados.

---

## �️ Stack Tecnológico

<table width="100%">
  <thead>
    <tr>
      <th align="left">Capa</th>
      <th align="left">Tecnología</th>
      <th align="left">Versión</th>
      <th align="left">Propósito</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Frontend</strong></td>
      <td>Next.js (App Router)</td>
      <td>^15.5.15</td>
      <td>Framework React para SSR y rendimiento optimizado.</td>
    </tr>
    <tr>
      <td><strong>Interfaz</strong></td>
      <td>React</td>
      <td>^19.0.0</td>
      <td>Biblioteca base para la construcción de UI declarativa.</td>
    </tr>
    <tr>
      <td><strong>Estilos</strong></td>
      <td>Tailwind CSS</td>
      <td>^3.4.1</td>
      <td>Framework de utilidades CSS para diseño responsivo y ligero.</td>
    </tr>
    <tr>
      <td><strong>Backend / DB</strong></td>
      <td>Supabase (BaaS)</td>
      <td>^2.49.1</td>
      <td>PostgreSQL, Autenticación y Almacenamiento en tiempo real.</td>
    </tr>
    <tr>
      <td><strong>Iconografía</strong></td>
      <td>Lucide React</td>
      <td>^0.477.0</td>
      <td>Set de iconos vectoriales consistentes y ligeros.</td>
    </tr>
    <tr>
      <td><strong>Escaneo</strong></td>
      <td>ZXing Browser</td>
      <td>^0.1.5</td>
      <td>Lector de códigos de barras e ISBN mediante cámara.</td>
    </tr>
    <tr>
      <td><strong>PWA</strong></td>
      <td>Next-PWA</td>
      <td>^10.2.9</td>
      <td>Capacidad de instalación como aplicación de escritorio/móvil.</td>
    </tr>
  </tbody>
</table>

---

## � Arquitectura y Estructura del Proyecto

El proyecto sigue una estructura modular y escalable basada en los estándares de Next.js 15:

```text
CRA---Escuela/
├── public/              # Recursos estáticos (iconos, manifest, sw)
├── src/
│   ├── app/             # Rutas y Vistas (App Router)
│   │   ├── admin/       # Panel de administración
│   │   ├── agenda/      # Gestión de uso de sala
│   │   ├── caja/        # Registro de transacciones menores
│   │   ├── dashboard/   # Panel de control y KPIs
│   │   ├── inventario/  # Gestión de libros y catálogo
│   │   ├── prestamos/   # Operativa central de préstamos
│   │   └── socios/      # Administración de usuarios (alumnos/profesores)
│   ├── components/      # Componentes de UI reutilizables
│   │   ├── ui/          # Elementos base (Button, Input, Modal)
│   │   └── inventario/  # Componentes específicos de gestión
│   ├── services/        # Capa de servicios (Lógica de negocio y Supabase)
│   ├── context/         # Estado global (Autenticación y Sesión)
│   ├── utils/           # Clientes Supabase, helpers y constantes
│   └── hooks/           # Custom hooks para lógica compartida
```

---

## 💻 Funcionalidades por Vista

### 1. Dashboard Principal
*   **Descripción General:** Centro de control proactivo que muestra información crítica al iniciar sesión.
*   **Acciones:** Monitoreo de alertas de vencimiento, visualización de libros populares y seguimiento de deudores.
*   **Datos:** KPIs de disponibilidad real, contadores de equipos en taller y notificaciones de atrasos con código de colores.

### 2. Préstamos
*   **Descripción General:** Módulo operativo para la circulación de recursos.
*   **Acciones:** Registro de salidas (libros/equipos), procesamiento de devoluciones, cálculo automático de fechas y gestión de unidades dañadas.
*   **Datos:** Listado de préstamos activos con indicadores de tiempo y filtros por curso o materia.

### 3. Libros (Inventario)
*   **Descripción General:** Administración del catálogo bibliográfico institucional.
*   **Acciones:** Alta de libros mediante escaneo de ISBN (OpenLibrary API), gestión de stock, ubicación en estanterías y procesamiento masivo de datos.
*   **Datos:** Estado de stock (Crítico/Agotado) y estadísticas de rotación por ejemplar.

### 4. Equipos (Activos)
*   **Descripción General:** Control de activos tecnológicos (tablets, proyectores, notebooks).
*   **Acciones:** Registro por número de serie, gestión de estados de mantenimiento y bajas justificadas.
*   **Datos:** Inventario técnico con trazabilidad individual de cada equipo.

### 5. Insumos
*   **Descripción General:** Gestión de materiales fungibles y recursos menores del CRA.
*   **Acciones:** Diferenciación entre recursos **prestables** (tijeras, calculadoras) y **consumibles** (cartulinas, lápices), control de stock total y disponible, y asignación de precios para venta en caja.
*   **Datos:** Listado buscable con alertas de stock bajo y segmentación por tipo de uso.

### 6. Socios
*   **Descripción General:** Gestión de la comunidad escolar autorizada.
*   **Acciones:** Registro de alumnos y profesores, validación automática de RUT chileno y asignación de cursos.
*   **Datos:** Directorio buscable por nombre o RUT con segmentación.

### 7. Caja
*   **Descripción General:** Control de ingresos menores por servicios del CRA.
*   **Acciones:** Registro de cobros por impresiones, fotocopias e insumos de oficina.
*   **Datos:** Resumen diario de recaudación agrupado por concepto.

### 8. Agenda
*   **Descripción General:** Coordinación de espacios físicos y actividades pedagógicas.
*   **Acciones:** Reserva de sala, registro de clases PIE y control de tiempos de ocupación.
*   **Datos:** Cronograma diario de actividades con estados en tiempo real.

### 9. Ayuda (Manual de Usuario)
*   **Descripción General:** Centro de asistencia integrado para el personal del CRA.
*   **Acciones:** Consulta de guías interactivas sobre flujos críticos (préstamos, taller, caja), instrucciones de instalación PWA y resolución de dudas comunes.
*   **Datos:** Contenido organizado por módulos con consejos prácticos para la operación diaria.

### 10. Panel Admin
*   **Descripción General:** Configuración avanzada y supervisión de seguridad.
*   **Acciones:** Gestión de cuentas de usuario, asignación de roles (Admin/Bibliotecario), reset de contraseñas y auditoría vía Bitácora.
*   **Datos:** Logs de movimientos del sistema y métricas consolidadas mensuales.

### 📱 Instalación como App (PWA)
El sistema es una **Progressive Web App**, lo que permite instalarlo en dispositivos móviles y computadoras para un acceso rápido y uso sin barras de navegador. Las instrucciones detalladas de instalación para Android, iOS y Escritorio se encuentran dentro del sistema en la sección de **Manual de Usuario**.

---

## ⚙️ Requisitos Previos e Instalación

### Requisitos Técnicos
- **Node.js:** >= 24.0.0 (LTS recomendada)
- **NPM:** Incluido con Node.js

### Pasos para Instalación

1.  **Clonación del Repositorio:**
    ```powershell
    git clone https://github.com/usuario/CRA---Escuela.git
    cd CRA---Escuela
    ```

2.  **Instalación de Dependencias:**
    ```powershell
    npm install
    ```

3.  **Configuración de Entorno:**
    Copia el archivo de ejemplo y completa tus propias credenciales:
    ```powershell
    Copy-Item .env.example .env.local
    ```
    El repositorio incluye [`.env.example`](./.env.example) con los nombres de todas las variables requeridas (sin valores reales). Edita `.env.local` con tus credenciales de Supabase:
    ```env
    NEXT_PUBLIC_SUPABASE_URL=tu_url_aqui
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=tu_clave_publishable_aqui
    SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key_aqui
    ```

4.  **Ejecución en Desarrollo:**
    ```powershell
    npm run dev
    ```
    El sistema estará disponible en [http://localhost:3000](http://localhost:3000).

---

## 👥 Roles de Usuario y Permisos

El sistema implementa una seguridad basada en perfiles (`Role-Based Access Control`):

| Rol | Capacidades Principales |
| :--- | :--- |
| **Administrador** | Acceso total, gestión de usuarios, auditoría de bitácora, reportes globales y cambio de roles. |
| **Bibliotecario** | Operativa diaria: préstamos, inventario, socios, caja y agenda. No puede gestionar otros usuarios. |
