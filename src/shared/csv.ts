export interface ReportCsvRow {
    title: string;
    description: string;
    referenceLocation: string;
    latitude: number | null;
    longitude: number | null;
    photoUrl: string | null;
    authorId: number;
    categoryId: number;
    zoneId: number;
}

export interface CsvImportError {
    line: number;
    message: string;
}

export interface CsvImportResult {
    imported: ReportCsvRow[];
    errors: CsvImportError[];
}

const HEADERS = [
    'title',
    'description',
    'referenceLocation',
    'latitude',
    'longitude',
    'photoUrl',
    'authorId',
    'categoryId',
    'zoneId',
] as const;

function escapeCell(value: string | number | null | undefined): string {
    if (value === null || value === undefined) return '';
    const text = String(value);
    if (/[",\r\n]/.test(text)) {
        return `"${text.replace(/"/g, '""')}"`;
    }
    return text;
}

export function exportReportsToCsv(rows: ReadonlyArray<ReportCsvRow>): string {
    const lines = [HEADERS.join(',')];
    for (const row of rows) {
        lines.push(
            [
                escapeCell(row.title),
                escapeCell(row.description),
                escapeCell(row.referenceLocation),
                escapeCell(row.latitude),
                escapeCell(row.longitude),
                escapeCell(row.photoUrl),
                escapeCell(row.authorId),
                escapeCell(row.categoryId),
                escapeCell(row.zoneId),
            ].join(','),
        );
    }
    return lines.join('\n');
}

function parseCsvLine(line: string): string[] {
    const cells: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const ch = line[i] as string;
        if (inQuotes) {
            if (ch === '"' && line[i + 1] === '"') {
                current += '"';
                i++;
            } else if (ch === '"') {
                inQuotes = false;
            } else {
                current += ch;
            }
        } else if (ch === '"') {
            inQuotes = true;
        } else if (ch === ',') {
            cells.push(current);
            current = '';
        } else {
            current += ch;
        }
    }

    if (inQuotes) {
        throw new Error('Comillas sin cerrar en la fila');
    }

    cells.push(current);
    return cells;
}

function parseOptionalCoord(raw: string, label: string): number | null {
    const trimmed = raw.trim();
    if (trimmed === '') return null;
    const num = Number(trimmed);
    if (!Number.isFinite(num)) {
        throw new Error(`${label} inválida: "${raw}"`);
    }
    return num;
}

function parsePositiveInt(raw: string, field: string): number {
    const num = Number(raw.trim());
    if (!Number.isInteger(num) || num <= 0) {
        throw new Error(`${field} debe ser un entero positivo`);
    }
    return num;
}

export function importReportsFromCsv(csvText: string): CsvImportResult {
    const normalized = csvText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    const rawLines = normalized.split('\n');

    const imported: ReportCsvRow[] = [];
    const errors: CsvImportError[] = [];

    if (rawLines.length === 0 || (rawLines[0] ?? '').trim() === '') {
        return { imported, errors: [{ line: 1, message: 'El CSV está vacío' }] };
    }

    const headerCells = parseCsvLine(rawLines[0] as string).map((h) => h.trim());
    const indexByName = new Map<string, number>();
    headerCells.forEach((name, idx) => indexByName.set(name, idx));

    for (const requiredHeader of [
        'title',
        'description',
        'referenceLocation',
        'authorId',
        'categoryId',
        'zoneId',
    ]) {
        if (!indexByName.has(requiredHeader)) {
            return {
                imported,
                errors: [{ line: 1, message: `Falta la columna obligatoria "${requiredHeader}"` }],
            };
        }
    }

    for (let i = 1; i < rawLines.length; i++) {
        const lineNumber = i + 1;
        const line = rawLines[i] as string;
        if (line.trim() === '') continue;

        try {
            const cells = parseCsvLine(line);
            const get = (key: string) => {
                const idx = indexByName.get(key);
                return idx === undefined ? '' : (cells[idx] ?? '');
            };

            const title = get('title').trim();
            const description = get('description').trim();
            const referenceLocation = get('referenceLocation').trim();

            if (!title || !description || !referenceLocation) {
                throw new Error('title, description y referenceLocation son obligatorios');
            }

            const authorId = parsePositiveInt(get('authorId'), 'authorId');
            const categoryId = parsePositiveInt(get('categoryId'), 'categoryId');
            const zoneId = parsePositiveInt(get('zoneId'), 'zoneId');
            const latitude = parseOptionalCoord(get('latitude'), 'latitude');
            const longitude = parseOptionalCoord(get('longitude'), 'longitude');
            const photoUrlRaw = get('photoUrl').trim();

            imported.push({
                title,
                description,
                referenceLocation,
                latitude,
                longitude,
                photoUrl: photoUrlRaw === '' ? null : photoUrlRaw,
                authorId,
                categoryId,
                zoneId,
            });
        } catch (err) {
            errors.push({
                line: lineNumber,
                message: err instanceof Error ? err.message : String(err),
            });
        }
    }

    return { imported, errors };
}