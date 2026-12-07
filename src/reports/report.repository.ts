import { Pool } from "pg";
import type {
    CreateReportInput,
    Report,
    ReportListFilters,
    UpdateReportInput,
} from "./report.model.js";

export class ReportRepository {
    private readonly db: Pool;

    constructor(db: Pool) {
        this.db = db;
    }

    async findAll(filters: ReportListFilters = {}): Promise<Report[]> {
        const conditions: string[] = [];
        const params: unknown[] = [];

        if (filters.status) {
            params.push(filters.status);
            conditions.push(`status = $${params.length}`);
        }
        if (filters.moderationStatus) {
            params.push(filters.moderationStatus);
            conditions.push(`moderation_status = $${params.length}`);
        }
        if (typeof filters.categoryId === "number") {
            params.push(filters.categoryId);
            conditions.push(`category_id = $${params.length}`);
        }
        if (typeof filters.zoneId === "number") {
            params.push(filters.zoneId);
            conditions.push(`zone_id = $${params.length}`);
        }

        const limit = Math.min(Math.max(filters.limit ?? 20, 1), 100);
        const offset = Math.max(filters.offset ?? 0, 0);

        params.push(limit, offset);
        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

        const sql = `
      SELECT
        id,
        title,
        description,
        status,
        moderation_status AS "moderationStatus",
        reference_location AS "referenceLocation",
        latitude,
        longitude,
        photo_url AS "photoUrl",
        author_id AS "authorId",
        category_id AS "categoryId",
        zone_id AS "zoneId",
        created_at AS "createdAt"
      FROM reports
      ${whereClause}
      ORDER BY id DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `;

        const result = await this.db.query<Report>(sql, params);
        return result.rows;
    }

    async findById(id: number): Promise<Report | null> {
        const sql = `
      SELECT
        id,
        title,
        description,
        status,
        moderation_status AS "moderationStatus",
        reference_location AS "referenceLocation",
        latitude,
        longitude,
        photo_url AS "photoUrl",
        author_id AS "authorId",
        category_id AS "categoryId",
        zone_id AS "zoneId",
        created_at AS "createdAt"
      FROM reports
      WHERE id = $1
    `;
        const result = await this.db.query<Report>(sql, [id]);
        return result.rows[0] ?? null;
    }

    async create(input: CreateReportInput): Promise<Report> {
        const sql = `
      INSERT INTO reports (
        title,
        description,
        reference_location,
        latitude,
        longitude,
        photo_url,
        author_id,
        category_id,
        zone_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING
        id,
        title,
        description,
        status,
        moderation_status AS "moderationStatus",
        reference_location AS "referenceLocation",
        latitude,
        longitude,
        photo_url AS "photoUrl",
        author_id AS "authorId",
        category_id AS "categoryId",
        zone_id AS "zoneId",
        created_at AS "createdAt"
    `;
        const params = [
            input.title,
            input.description,
            input.referenceLocation,
            input.latitude ?? null,
            input.longitude ?? null,
            input.photoUrl ?? null,
            input.authorId,
            input.categoryId,
            input.zoneId,
        ];
        const result = await this.db.query<Report>(sql, params);
        return result.rows[0];
    }

    async update(id: number, input: UpdateReportInput): Promise<Report | null> {
        const updates: string[] = [];
        const params: unknown[] = [];

        if (input.title !== undefined) {
            params.push(input.title);
            updates.push(`title = $${params.length}`);
        }
        if (input.description !== undefined) {
            params.push(input.description);
            updates.push(`description = $${params.length}`);
        }
        if (input.status !== undefined) {
            params.push(input.status);
            updates.push(`status = $${params.length}`);
        }
        if (input.moderationStatus !== undefined) {
            params.push(input.moderationStatus);
            updates.push(`moderation_status = $${params.length}`);
        }
        if (input.referenceLocation !== undefined) {
            params.push(input.referenceLocation);
            updates.push(`reference_location = $${params.length}`);
        }
        if (input.latitude !== undefined) {
            params.push(input.latitude);
            updates.push(`latitude = $${params.length}`);
        }
        if (input.longitude !== undefined) {
            params.push(input.longitude);
            updates.push(`longitude = $${params.length}`);
        }
        if (input.photoUrl !== undefined) {
            params.push(input.photoUrl);
            updates.push(`photo_url = $${params.length}`);
        }

        if (updates.length === 0) {
            return this.findById(id);
        }

        params.push(id);
        const sql = `
      UPDATE reports
      SET ${updates.join(", ")}
      WHERE id = $${params.length}
      RETURNING
        id,
        title,
        description,
        status,
        moderation_status AS "moderationStatus",
        reference_location AS "referenceLocation",
        latitude,
        longitude,
        photo_url AS "photoUrl",
        author_id AS "authorId",
        category_id AS "categoryId",
        zone_id AS "zoneId",
        created_at AS "createdAt"
    `;
        const result = await this.db.query<Report>(sql, params);
        return result.rows[0] ?? null;
    }

    async remove(id: number): Promise<boolean> {
        const sql = "DELETE FROM reports WHERE id = $1";
        const result = await this.db.query(sql, [id]);
        return (result.rowCount ?? 0) > 0;
    }
}