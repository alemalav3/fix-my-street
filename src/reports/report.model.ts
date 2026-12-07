export type ReportStatus = "pendiente" | "en_progreso" | "resuelto" | "rechazado";
export type ModerationStatus = "pendiente_revision" | "aprobado" | "rechazado";

export interface Report {
    id: number;
    title: string;
    description: string;
    status: ReportStatus;
    moderationStatus: ModerationStatus;
    referenceLocation: string;
    latitude: number | null;
    longitude: number | null;
    photoUrl: string | null;
    authorId: number;
    categoryId: number;
    zoneId: number;
    createdAt: string;
}

export interface CreateReportInput {
    title: string;
    description: string;
    referenceLocation: string;
    latitude?: number | null;
    longitude?: number | null;
    photoUrl?: string | null;
    authorId: number;
    categoryId: number;
    zoneId: number;
}

export interface UpdateReportInput {
    title?: string;
    description?: string;
    status?: ReportStatus;
    moderationStatus?: ModerationStatus;
    referenceLocation?: string;
    latitude?: number | null;
    longitude?: number | null;
    photoUrl?: string | null;
    note?: string;
}

export interface ReportListFilters {
    status?: ReportStatus;
    moderationStatus?: ModerationStatus;
    categoryId?: number;
    zoneId?: number;
    limit?: number;
    offset?: number;
}