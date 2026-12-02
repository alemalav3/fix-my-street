# Reto técnico distintivo (H9.1)

**Reto asignado:** Geolocalización + foto + cola de moderación

## El problema

Cuando un ciudadano reporta una falla urbana (bache, luminaria apagada, fuga de agua), las descripciones de texto libre suelen ser imprecisas para las cuadrillas de mantenimiento y carecen de respaldo visual. Además, si ingresan muchos reportes al mismo tiempo, el equipo gestor necesita revisar y moderar las incidencias en un orden controlado antes de que pasen a atención operativa.

## Cómo lo resolví

1. **Geolocalización y captura de foto en el frontend (`src/reports/report.view.ts`):**
   - Al crear un reporte, se solicitan las coordenadas GPS mediante `navigator.geolocation.getCurrentPosition()` y se adjunta una fotografía del incidente capturada desde la cámara del dispositivo.
2. **Cola de moderación propia (`src/shared/structures/moderation-queue.ts`):**
   - Implementé a mano una cola basada en nodos enlazados (o arreglo circular / montículo binario si prioriza severidad) que almacena los reportes recién creados en estado `pendiente`.
   - Elegí esta estructura porque el flujo de moderación exige extraer siempre el siguiente reporte pendiente sin recorrer todo el listado y mantener un orden determinista (`FIFO` por orden de llegada o prioridad por urgencia).

## Complejidad

- **Encolar (`enqueue`) y desencolar (`dequeue`) en cola FIFO con punteros `head` y `tail`:**
  - **Tiempo:** $O(1)$ constante tanto para insertar un reporte nuevo como para extraer el siguiente reporte a moderar.
  - **Memoria:** $O(n)$, donde $n$ es la cantidad de reportes pendientes en espera de moderación.
  *(Nota: Si se implementa como cola de prioridad con binary heap por urgencia, `enqueue` y `dequeue` pasan a $O(\log n)$ en tiempo y se mantienen en $O(n)$ en memoria).*

## Cómo probarlo en vivo

1. Abrir la aplicación en un dispositivo móvil o navegador con permisos de ubicación y cámara habilitados (en despliegue HTTPS o `localhost`).
2. Ir al formulario de **Nuevo reporte**, presionar **Obtener ubicación actual**, capturar o adjuntar una foto y enviar el formulario.
3. Verificar en el panel de **Cola de moderación** que el reporte ingresa al final de la cola con sus coordenadas y vista previa de la imagen.
4. Aprobar o rechazar el reporte desde la vista de moderación y comprobar que se desencola el siguiente elemento y se actualiza su estado en PostgreSQL.