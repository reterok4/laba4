import { all, get, run, escapeSqlString } from '../db/dbClient';
import { StatusResponseDto } from '../dtos/status.dto';

class StatusRepository {
    async getAll(): Promise<StatusResponseDto[]> {
        const rows = await all<any>("SELECT * FROM Statuses;");
        return rows.map(r => ({ ...r, id: r.id.toString() }));
    }

    async getById(id: string): Promise<StatusResponseDto | undefined> {
        const row = await get<any>(`SELECT * FROM Statuses WHERE id = ${Number(id)};`);
        return row ? { ...row, id: row.id.toString() } : undefined;
    }

    async create(data: Omit<StatusResponseDto, 'id'>): Promise<StatusResponseDto> {
        const result = await run(`
            INSERT INTO Statuses (name, colorCode)
            VALUES ('${escapeSqlString(data.name)}', '${escapeSqlString(data.colorCode)}');
        `);
        return (await this.getById(result.lastID.toString()))!;
    }

    async delete(id: string): Promise<boolean> {
        const result = await run(`DELETE FROM Statuses WHERE id = ${Number(id)};`);
        return result.changes > 0;
    }
}
export default new StatusRepository();