import { describe, it, expect, beforeAll, afterAll } from "vitest";
import express from "express";
import request from "supertest";
import { createPool } from "../../src/shared/db.js";
import { ReportRepository } from "../../src/reports/report.repository.js";
import { createReportRouter } from "../../src/reports/report.routes.js";

try {
    process.loadEnvFile(".env");
} catch {
    // En CI no hay .env.
}

describe("API REST /api/reports (integración)", () => {
    const connectionString =
        process.env.TEST_DATABASE_URL ?? process.env.DATABASE_URL!;
    const pool = createPool(connectionString);
    const app = express();
    app.use(express.json());
    app.use("/api/reports", createReportRouter(new ReportRepository(pool)));

    let createdId = 0;
    let authorId = 0;
    let categoryId = 0;
    let zoneId = 0;

    beforeAll(async () => {
        await pool.query(`
            INSERT INTO users (name, email, role)
            VALUES ('Usuario CI', 'ci-test@fixmystreet.local', 'citizen')
            ON CONFLICT (email) DO NOTHING
        `);
        await pool.query(`
            INSERT INTO categories (name, description)
            VALUES ('Baches CI', 'Categoría de prueba para integración')
            ON CONFLICT (name) DO NOTHING
        `);
        await pool.query(`
            INSERT INTO zones (name, district)
            VALUES ('Zona CI', 'Distrito Central')
            ON CONFLICT (name) DO NOTHING
        `);

        const u = await pool.query<{ id: number }>("SELECT id FROM users LIMIT 1");
        const c = await pool.query<{ id: number }>("SELECT id FROM categories LIMIT 1");
        const z = await pool.query<{ id: number }>("SELECT id FROM zones LIMIT 1");

        authorId = u.rows[0].id;
        categoryId = c.rows[0].id;
        zoneId = z.rows[0].id;
    });

    afterAll(async () => {
        await pool.end();
    });

    it("POST /api/reports crea un reporte y GET /api/reports/:id lo devuelve", async () => {
        const postRes = await request(app).post("/api/reports").send({
            title: "Bache profundo en prueba de integración",
            description: "Requiere intervención de cuadrilla vial",
            referenceLocation: "Av. Principal con Calle 4",
            latitude: 10.491,
            longitude: -66.902,
            authorId,
            categoryId,
            zoneId,
        });

        expect(postRes.status).toBe(201);
        createdId = postRes.body.data.id;
        expect(createdId).toBeGreaterThan(0);

        const getRes = await request(app).get(`/api/reports/${createdId}`);
        expect(getRes.status).toBe(200);
        expect(getRes.body.data.title).toBe("Bache profundo en prueba de integración");
    });

    it("GET /api/reports lista reportes", async () => {
        const res = await request(app).get("/api/reports?limit=5");
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body.data)).toBe(true);
        expect(res.body.data.length).toBeGreaterThan(0);
    });

    it("PATCH /api/reports/:id actualiza el estado y DELETE /api/reports/:id lo elimina", async () => {
        const patchRes = await request(app)
            .patch(`/api/reports/${createdId}`)
            .send({ status: "en_progreso" });
        expect(patchRes.status).toBe(200);
        expect(patchRes.body.data.status).toBe("en_progreso");

        const delRes = await request(app).delete(`/api/reports/${createdId}`);
        expect(delRes.status).toBe(204);

        const checkRes = await request(app).get(`/api/reports/${createdId}`);
        expect(checkRes.status).toBe(404);
    });
});