import { describe, expect, it } from 'vitest';
import { exportReportsToCsv, importReportsFromCsv } from '../../src/shared/csv.js';

describe('CSV de reportes (H5.3)', () => {
    it('exporta y reimporta filas escapando comas y comillas', () => {
        const csv = exportReportsToCsv([
            {
                title: 'Bache, av. principal',
                description: 'Dice "urgente"',
                referenceLocation: 'La Pastora',
                latitude: 10.51,
                longitude: -66.91,
                photoUrl: null,
                authorId: 1,
                categoryId: 2,
                zoneId: 3,
            },
        ]);

        const result = importReportsFromCsv(csv);
        expect(result.errors).toEqual([]);
        expect(result.imported).toHaveLength(1);
        expect(result.imported[0]?.title).toBe('Bache, av. principal');
        expect(result.imported[0]?.description).toBe('Dice "urgente"');
    });

    it('importa 1.000 filas y reporta errores línea por línea sin detenerse', () => {
        const header = 'title,description,referenceLocation,latitude,longitude,photoUrl,authorId,categoryId,zoneId';
        const rows = Array.from({ length: 1000 }, (_, idx) => {
            if (idx === 4) {
                return `Reporte ${idx},Falta zona,Calle 1,,,,1,2,0`;
            }
            return `Reporte ${idx},Descripción ${idx},Sector ${idx},10.5,-66.9,,1,2,3`;
        });

        const result = importReportsFromCsv([header, ...rows].join('\n'));
        expect(result.imported).toHaveLength(999);
        expect(result.errors).toEqual([
            { line: 6, message: 'zoneId debe ser un entero positivo' },
        ]);
    });

    it('reporta error cuando el CSV está vacío o faltan columnas obligatorias', () => {
        const emptyResult = importReportsFromCsv('');
        expect(emptyResult.imported).toEqual([]);
        expect(emptyResult.errors[0]?.line).toBe(1);

        const missingHeaderResult = importReportsFromCsv('title,description\nBache,Grande');
        expect(missingHeaderResult.imported).toEqual([]);
        expect(missingHeaderResult.errors[0]?.line).toBe(1);
    });
});