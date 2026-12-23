import { Router, type Request, type Response } from "express";
import type { ReportRepository } from "./report.repository.js";
import type { ReportStatus, ModerationStatus } from "./report.model.js";
import { exportReportsToCsv, importReportsFromCsv } from "../shared/csv.js";

export function createReportRouter(repository: ReportRepository): Router {
    const router = Router();

    // Exportar CSV (GET /api/reports/export.csv)
    router.get("/export.csv", async (req: Request, res: Response) => {
        try {
            const filters = {
                status: req.query.status as ReportStatus | undefined,
                moderationStatus: req.query.moderationStatus as ModerationStatus | undefined,
                categoryId: req.query.categoryId ? Number(req.query.categoryId) : undefined,
                zoneId: req.query.zoneId ? Number(req.query.zoneId) : undefined,
                limit: req.query.limit ? Number(req.query.limit) : 100,
                offset: req.query.offset ? Number(req.query.offset) : 0,
            };
            const items = await repository.findAll(filters);
            const csv = exportReportsToCsv(items);

            res.setHeader("Content-Type", "text/csv; charset=utf-8");
            res.setHeader("Content-Disposition", 'attachment; filename="reports.csv"');
            res.status(200).send(csv);
        } catch (err) {
            res.status(500).json({ error: "Error al exportar CSV", detail: String(err) });
        }
    });

    // Importar CSV (POST /api/reports/import.csv)
    router.post("/import.csv", async (req: Request, res: Response) => {
        const csvText = typeof req.body === "string" ? req.body : req.body?.csv;
        if (typeof csvText !== "string" || csvText.trim() === "") {
            res.status(400).json({ error: "Debes enviar contenido CSV en el cuerpo" });
            return;
        }

        const parsed = importReportsFromCsv(csvText);
        const created: Awaited<ReturnType<ReportRepository["create"]>>[] = [];
        const errors = [...parsed.errors];

        for (const [i, item] of parsed.imported.entries()) {
            try {
                const saved = await repository.create(item);
                created.push(saved);
            } catch (err) {
                errors.push({
                    line: i + 2,
                    message: err instanceof Error ? err.message : String(err),
                });
            }
        }

        res.status(200).json({
            importedCount: created.length,
            errorCount: errors.length,
            data: created,
            errors,
        });
    });

    // Listar reportes (GET /api/reports)
    router.get("/", async (req: Request, res: Response) => {
        try {
            const filters = {
                status: req.query.status as ReportStatus | undefined,
                moderationStatus: req.query.moderationStatus as ModerationStatus | undefined,
                categoryId: req.query.categoryId ? Number(req.query.categoryId) : undefined,
                zoneId: req.query.zoneId ? Number(req.query.zoneId) : undefined,
                limit: req.query.limit ? Number(req.query.limit) : 20,
                offset: req.query.offset ? Number(req.query.offset) : 0,
            };
            const items = await repository.findAll(filters);
            res.status(200).json({ data: items });
        } catch (err) {
            res.status(500).json({ error: "Error al listar reportes", detail: String(err) });
        }
    });

    // Ver detalle (GET /api/reports/:id)
    router.get("/:id", async (req: Request, res: Response) => {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({ error: "ID inválido" });
            return;
        }
        try {
            const report = await repository.findById(id);
            if (!report) {
                res.status(404).json({ error: "Reporte no encontrado" });
                return;
            }
            res.status(200).json({ data: report });
        } catch (err) {
            res.status(500).json({ error: "Error al consultar reporte", detail: String(err) });
        }
    });

    // Crear reporte (POST /api/reports)
    router.post("/", async (req: Request, res: Response) => {
        const {
            title,
            description,
            referenceLocation,
            latitude,
            longitude,
            photoUrl,
            authorId,
            categoryId,
            zoneId,
        } = req.body ?? {};

        if (!title || !description || !referenceLocation || !authorId || !categoryId || !zoneId) {
            res.status(400).json({ error: "Faltan campos obligatorios para crear el reporte" });
            return;
        }

        try {
            const createdReport = await repository.create({
                title: String(title),
                description: String(description),
                referenceLocation: String(referenceLocation),
                latitude: latitude !== undefined ? Number(latitude) : null,
                longitude: longitude !== undefined ? Number(longitude) : null,
                photoUrl: photoUrl ? String(photoUrl) : null,
                authorId: Number(authorId),
                categoryId: Number(categoryId),
                zoneId: Number(zoneId),
            });
            res.status(201).json({ data: createdReport });
        } catch (err) {
            res.status(400).json({ error: "No se pudo crear el reporte", detail: String(err) });
        }
    });

    // Editar reporte (PATCH /api/reports/:id)
    router.patch("/:id", async (req: Request, res: Response) => {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({ error: "ID inválido" });
            return;
        }
        try {
            const updated = await repository.update(id, req.body ?? {});
            if (!updated) {
                res.status(404).json({ error: "Reporte no encontrado" });
                return;
            }
            res.status(200).json({ data: updated });
        } catch (err) {
            res.status(400).json({ error: "No se pudo actualizar el reporte", detail: String(err) });
        }
    });

    // Borrar reporte (DELETE /api/reports/:id)
    router.delete("/:id", async (req: Request, res: Response) => {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({ error: "ID inválido" });
            return;
        }
        try {
            const deleted = await repository.remove(id);
            if (!deleted) {
                res.status(404).json({ error: "Reporte no encontrado" });
                return;
            }
            res.status(204).send();
        } catch (err) {
            res.status(500).json({ error: "No se pudo eliminar el reporte", detail: String(err) });
        }
    });

    return router;
}