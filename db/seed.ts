import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Falta DATABASE_URL. Copia .env.example a .env.');
  process.exit(1);
}

const TOTAL_REPORTS = 10_000;
const BATCH_SIZE = 2_000;

const client = new pg.Client({ connectionString: url });
await client.connect();

try {
  await client.query('BEGIN');

  await client.query(`
    INSERT INTO users (name, email, role) VALUES
      ('Ciudadano Demo', 'ciudadano.demo@calleviva.local', 'citizen'),
      ('Operador Urbano', 'operador.urbano@calleviva.local', 'operator'),
      ('Administrador Vial', 'admin.vial@calleviva.local', 'admin')
    ON CONFLICT (email) DO NOTHING;
  `);

  await client.query(`
    INSERT INTO categories (name, description) VALUES
      ('Baches y calzada', 'Hundimientos, grietas o asfalto deteriorado'),
      ('Alumbrado público', 'Luminarias apagadas, parpadeantes o postes dañados'),
      ('Drenaje y aguas', 'Alcantarillas obstruidas o filtraciones en la vía'),
      ('Arbolado y áreas verdes', 'Ramas caídas o poda pendiente en aceras'),
      ('Señalización y mobiliario', 'Semáforos, señales o bancos en mal estado')
    ON CONFLICT (name) DO NOTHING;
  `);

  await client.query(`
    INSERT INTO zones (name, district) VALUES
      ('Centro Histórico', 'Distrito Norte'),
      ('Bulevar Central', 'Distrito Centro'),
      ('Parque del Río', 'Distrito Sur'),
      ('Lomas del Valle', 'Distrito Oeste'),
      ('Puerta Este', 'Distrito Este')
    ON CONFLICT (name) DO NOTHING;
  `);

  await client.query(`
    INSERT INTO tags (name) VALUES
      ('urgente'),
      ('cuadrilla-vial'),
      ('iluminacion'),
      ('revision-foto'),
      ('accesibilidad')
    ON CONFLICT (name) DO NOTHING;
  `);

  const { rows: users } = await client.query<{ id: number }>('SELECT id FROM users ORDER BY id');
  const { rows: categories } = await client.query<{ id: number }>('SELECT id FROM categories ORDER BY id');
  const { rows: zones } = await client.query<{ id: number }>('SELECT id FROM zones ORDER BY id');
  const { rows: tags } = await client.query<{ id: number }>('SELECT id FROM tags ORDER BY id');

  await client.query('TRUNCATE TABLE status_history, report_tags, reports RESTART IDENTITY');

  const statuses = ['pendiente', 'en_progreso', 'resuelto'] as const;
  const modStatuses = ['pendiente_revision', 'aprobado'] as const;

  let created = 0;
  while (created < TOTAL_REPORTS) {
    const currentBatch = Math.min(BATCH_SIZE, TOTAL_REPORTS - created);
    const values: unknown[] = [];
    const placeholders: string[] = [];

    for (let i = 0; i < currentBatch; i++) {
      const idx = created + i + 1;
      const authorId = users[idx % users.length]!.id;
      const categoryId = categories[idx % categories.length]!.id;
      const zoneId = zones[idx % zones.length]!.id;
      const status = statuses[idx % statuses.length]!;
      const modStatus = modStatuses[idx % modStatuses.length]!;
      const lat = Number((10.48 + ((idx % 100) - 50) * 0.0005).toFixed(6));
      const lng = Number((-66.9 + ((idx % 100) - 50) * 0.0005).toFixed(6));
      const photoUrl = idx % 2 === 0 ? `/uploads/incidencia-${idx}.jpg` : null;

      const base = i * 11;
      placeholders.push(
        `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}, $${base + 8}, $${base + 9}, $${base + 10}, $${base + 11})`,
      );
      values.push(
        `Incidencia urbana #${idx}`,
        `Reporte de prueba #${idx} generado para validación de rendimiento y filtros.`,
        status,
        modStatus,
        `Calle ${((idx % 45) + 1)} con Av. ${((idx % 12) + 1)}`,
        lat,
        lng,
        photoUrl,
        categoryId,
        zoneId,
        authorId,
      );
    }

    const insertSql = `
      INSERT INTO reports (
        title, description, status, moderation_status, reference_location,
        latitude, longitude, photo_url, category_id, zone_id, author_id
      ) VALUES ${placeholders.join(', ')}
      RETURNING id
    `;
    const inserted = await client.query<{ id: number }>(insertSql, values);

    if (tags.length > 0 && inserted.rows.length > 0) {
      const tagValues: unknown[] = [];
      const tagPlaceholders: string[] = [];
      inserted.rows.forEach((row, rIdx) => {
        const tagId = tags[rIdx % tags.length]!.id;
        const pIdx = rIdx * 2;
        tagPlaceholders.push(`($${pIdx + 1}, $${pIdx + 2})`);
        tagValues.push(row.id, tagId);
      });
      await client.query(
        `INSERT INTO report_tags (report_id, tag_id) VALUES ${tagPlaceholders.join(', ')} ON CONFLICT DO NOTHING`,
        tagValues,
      );
    }

    created += currentBatch;
  }

  await client.query('COMMIT');
  console.log(`Seed completado. Total de reportes en BD: ${TOTAL_REPORTS.toLocaleString('es-VE')}`);
} catch (error) {
  await client.query('ROLLBACK');
  console.error('No se pudieron cargar los datos:', (error as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}