# PRD · <Fix my street>

> Documento de requisitos del producto (Product Requirements Document).
> Complétalo en el Sprint 0 (historia H0.3) y pide la aprobación del profesor en un Issue.
> Cada requisito funcional (RF) se convierte en un Issue con la plantilla "Historia de usuario".

| Campo | Valor |
| --- | --- |
| Alumno |Andrés Malavé|
| Proyecto n.º |31|
| Sitio de referencia |FixMyStreet|
| Compañero revisor | |
| URL desplegada | (se completa en el Sprint 5) |

## 1. Problema
Los reportes de problemas en la vía pública y servicios urbanos suelen dispersarse en canales informales o perderse sin seguimiento claro, lo que dificulta priorizar incidencias y comunicar avances a los vecinos.

## 2. Usuarios
- **Ciudadano:** Persona que reporta una incidencia urbana y consulta su avance.
- **Gestor / Operador:** Persona que valida, clasifica y actualiza el estado de los reportes.

## 3. Alcance (MVP / Sprint 0–1)
- **Incluye:** Registro y listado de incidencias urbanas, filtrado por estado/categoría, detalle de reporte y actualización de estado.
- **No incluye (por ahora):** Integración con sistemas municipales externos, notificaciones SMS masivas o facturación.

## 4. Requisitos funcionales y no funcionales
- **RF1:** Crear un reporte con título, descripción, categoría y ubicación/referencia.
- **RF2:** Listar y filtrar reportes existentes.
- **RF3:** Actualizar el estado de un reporte (por ejemplo: `pendiente`, `en_progreso`, `resuelto`).
- **RNF1:** Interfaz clara y usable en escritorio y móvil; respuestas rápidas de la API y base de datos en entorno local.

## 5. Estructura prevista en `src/`
src/
├── reports/
│   ├── report.model.ts
│   ├── report.repository.ts
│   ├── report.routes.ts
│   ├── report.api.ts
│   └── report.view.ts
├── categories/
│   ├── category.model.ts
│   ├── category.repository.ts
│   └── category.routes.ts
├── zones/
│   ├── zone.model.ts
│   ├── zone.repository.ts
│   └── zone.routes.ts
├── assignments/
│   ├── assignment.model.ts
│   ├── assignment.repository.ts
│   └── assignment.routes.ts
├── shared/
└── app/

-

## 6. Requisitos funcionales

| ID | Requisito | Prioridad |
| RF-01 | Registrar un reporte urbano con título, descripción, categoría, zona/ubicación y prioridad inicial | Alta |
| RF-02 | Listar reportes y filtrarlos por estado (pendiente, en_progreso, resuelto), categoría o zona | Alta |
| RF-03 | Consultar el detalle completo de un reporte y su historial de seguimiento o notas | Media |
| RF-04 | Actualizar el estado de un reporte y registrar observaciones del gestor u operador | Alta |
| RF-05 | Asociar o filtrar etiquetas/cuadrillas vinculadas a un reporte (relación muchos a muchos) | Media |

## 7. Requisitos no funcionales

- Responsive, móvil primero (375 px y 1280 px).
- Lighthouse ≥ 90 en Accesibilidad y Buenas prácticas.
- 0 errores en la consola del navegador.
- Funciona con 10.000 registros sin congelarse.

## 8. Modelo de datos

erDiagram
  USERS ||--o{ REPORTS : reporta
  CATEGORIES ||--o{ REPORTS : clasifica
  ZONES ||--o{ REPORTS : ubica
  REPORTS ||--o{ REPORT_TAGS : agrupa
  TAGS ||--o{ REPORT_TAGS : etiqueta
  REPORTS ||--o{ STATUS_HISTORY : registra
  USERS ||--o{ STATUS_HISTORY : actualiza

  USERS {
    int id PK
    text name
    text email UK
    text role
    timestamptz created_at
  }
  CATEGORIES {
    int id PK
    text name UK
    text description
  }
  ZONES {
    int id PK
    text name UK
    text district
  }
  REPORTS {
    int id PK
    text title
    text description
    text status
    text moderation_status
    text reference_location
    double precision latitude
    double precision longitude
    text photo_url
    int author_id FK
    int category_id FK
    int zone_id FK
    timestamptz created_at
  }
  TAGS {
    int id PK
    text name UK
  }
  REPORT_TAGS {
    int report_id PK,FK
    int tag_id PK,FK
  }
  STATUS_HISTORY {
    int id PK
    int report_id FK
    int changed_by FK
    text previous_status
    text new_status
    text note
    timestamptz changed_at
  }

## 9. Reto técnico distintivo

- **Reto asignado:** Geolocalización + foto + cola de moderación (Proyecto n.º 31 · FixMyStreet).
- **Problema que resuelve:** Los reportes ciudadanos suelen carecer de ubicación exacta y evidencia verificable, y ante picos de reportes simultáneos los operadores necesitan un flujo ordenado para validar incidencias antes de publicarlas o asignarlas.
- **Cómo se resolverá:**
  1. **Captura en cliente (Periféricos Web):** Uso de la API `navigator.geolocation` para obtener latitud y longitud precisas del incidente (con respaldo manual de dirección) y captura de fotografía desde la cámara/dispositivo (`getUserMedia` / captura nativa) con validación de formato y tamaño.
  2. **Cola de moderación (`src/shared/structures/`):** Implementación propia de una cola FIFO / cola de prioridad (`moderation-queue.ts`) para gestionar los reportes entrantes en estado `pendiente_revision`. Permite a los operadores aprobar, rechazar o escalar reportes en orden estricto de llegada o urgencia, conectándose luego con la tabla `reports` y `status_history` en PostgreSQL.
- **Impacto en el modelo de datos:** La tabla `reports` incorporará los campos `latitude`, `longitude`, `photo_url` (o ruta de archivo) y el estado inicial de moderación.

## 10. Riesgos y preguntas abiertas

-Volumen de datos (10.000 registros): Garantizar que las consultas de listado, filtrado y búsqueda respondan con fluidez y sin degradar la UI.

-Coherencia de estados y migraciones: Mantener sincronizadas las restricciones CHECK y claves foráneas en db/migrations/ para que npm run db:reset y npm run seed sean repetibles sin fallos.

-Definición exacta del reto y alcance por sprint: Confirmar en docs/reto.md el reto exacto del catálogo para alinear su implementación con las entregas de los sprints siguientes.
