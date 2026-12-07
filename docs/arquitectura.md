# Arquitectura · Screaming architecture

Este proyecto usa **screaming architecture** (arquitectura que grita): al abrir `src/` se entiende
**de qué trata el producto**, no con qué tecnología está hecho. Cada carpeta de primer nivel es una
**funcionalidad del negocio**, y cada funcionalidad contiene todo lo suyo: modelo, SQL, API y pantalla.

> El término viene de Robert C. Martin: así como el plano de una casa "grita" *cocina*, *dormitorio*,
> *baño*, la estructura de un sistema debe gritar *ventas*, *inventario*, *clientes*, no
> *controllers*, *models*, *services*.

## Estructura

```
`src/` organiza el código por capacidades y dominios del negocio urbano en lugar de capas técnicas genéricas:

- `src/reports/`: Modelo (`report.model.ts`), acceso SQL parametrizado (`report.repository.ts`), rutas (`report.routes.ts`), cliente API (`report.api.ts`) y vista (`report.view.ts`).
- `src/categories/`: Categorías de incidencias urbanas.
- `src/zones/`: Zonas y distritos con referencia geográfica.
- `src/assignments/`: Asignación de reportes a cuadrillas u operadores y transiciones de estado.
- `src/moderation/`: Cola de moderación previa (geolocalización + foto + prioridad) y reglas de validación.
- `src/shared/`: Utilidades transversales, conexión a PostgreSQL y logger condicional.
- `src/app/`: Punto de entrada del servidor/aplicación y registro de rutas.
```

## Cómo se ve en un producto real

Ejemplo, proyecto 1 · *Punto de venta para bodega*:

```
src/
├── products/      catálogo, código de barras, precios
├── inventory/     existencias, entradas, ajustes
├── sales/         venta, carrito, deshacer (usa shared/structures/stack.ts)
├── customers/     clientes y su historial
├── reports/       reporte de ventas con JOIN y gráfico en Canvas
├── auth/          registro, inicio de sesión y roles
├── shared/
└── app/
```

Sin leer una línea de código se sabe que es un sistema de ventas. Con capas técnicas
(`controllers/`, `models/`, `services/`) podría ser cualquier cosa.

## Reglas

| Regla | Por qué |
| --- | --- |
| Una carpeta por funcionalidad, con nombre del negocio en inglés y en plural (`sales`, `appointments`) | La estructura cuenta qué hace el producto |
| Cada funcionalidad tiene su `*.model.ts` | Sus tipos son el contrato entre API, base de datos y pantalla |
| Prohibidas en `src/` las carpetas por capa técnica: `controllers`, `models`, `services`, `routes`, `views`, `utils`, `lib`, `server`, `web`… | Repartirían una funcionalidad en cinco lugares |
| `shared/` no importa nada de ninguna funcionalidad | Lo compartido no puede depender del negocio |
| Las funcionalidades no importan nada de `app/` | `app/` conecta las funcionalidades, no al revés |
| Una funcionalidad puede usar otra solo a través de su `*.model.ts` o su repositorio | Así el acoplamiento se ve y se controla |
| Las migraciones viven en `db/migrations/` | PostgreSQL necesita un único orden de migraciones |

`tests/unit/architecture.test.ts` comprueba estas reglas en cada `npm test` y en la CI. Si alguien crea
`src/controllers/`, la CI queda en rojo.

## Cómo agregar una funcionalidad nueva

1. Crea la carpeta: `src/sales/`.
2. `sale.model.ts`: tipos y esquema Zod.
3. Migración `db/migrations/00N_sales.sql` con sus tablas.
4. `sale.repository.ts`: el SQL.
5. `sale.routes.ts`: los endpoints. Móntalos en `src/app/create-app.ts`: `app.use('/api/sales', …)`.
6. `sale.api.ts` y `sale.view.ts`: la pantalla. Arráncala en `src/app/web/main.ts`.
7. Pruebas en `tests/integration/sales.api.test.ts`.

## Diagrama

```
- `src/reports/`: Modelo (`report.model.ts`), acceso SQL parametrizado (`report.repository.ts`), rutas (`report.routes.ts`), cliente API (`report.api.ts`) y vista (`report.view.ts`).
- `src/categories/`: Categorías de incidencias urbanas.
- `src/zones/`: Zonas y distritos con referencia geográfica.
- `src/assignments/`: Asignación de reportes a cuadrillas u operadores y transiciones de estado.
- `src/moderation/`: Cola de moderación previa (geolocalización + foto + prioridad) y reglas de validación.
- `src/shared/`: Utilidades transversales, conexión a PostgreSQL y logger condicional.
- `src/app/`: Punto de entrada del servidor/aplicación y registro de rutas
```
