export interface ModerationQueueItem {
    reportId: number;
    title: string;
    priority: 1 | 2 | 3; // 1 = alta urgencia, 3 = normal
    hasPhoto: boolean;
    hasCoordinates: boolean;
    queuedAt: string;
}