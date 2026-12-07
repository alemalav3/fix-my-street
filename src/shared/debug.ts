export function isDebugEnabled(): boolean {
    const isProd = process.env.NODE_ENV === "production";
    const debugFlag = process.env.DEBUG === "true" || process.env.DEBUG === "1";
    return !isProd && debugFlag;
}

export function debugLog(scope: string, message: string, meta?: unknown): void {
    if (!isDebugEnabled()) {
        return;
    }
    if (meta !== undefined) {
        console.debug(`[DEBUG:${scope}] ${message}`, meta);
    } else {
        console.debug(`[DEBUG:${scope}] ${message}`);
    }
}