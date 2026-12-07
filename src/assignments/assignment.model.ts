export interface StatusHistoryEntry {
    id: number;
    reportId: number;
    changedBy: number | null;
    previousStatus: string;
    newStatus: string;
    note: string;
    changedAt: string;
}