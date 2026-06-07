import { all, get, run, escapeSqlString } from '../db/dbClient';
import { CreateTicketDto, TicketResponseDto, UpdateTicketDto } from '../dtos/ticket.dto';

class TicketRepository {
    async getAll(statusId?: string, sort?: 'asc' | 'desc'): Promise<TicketResponseDto[]> {
        let sql = "SELECT * FROM Tickets";
        if (statusId) {
            sql += ` WHERE statusId = ${Number(statusId)}`;
        }
        
        // Sorting using CASE for priorities
        if (sort) {
            const order = sort === 'asc' ? 'ASC' : 'DESC';
            sql += ` ORDER BY CASE priority WHEN 'Low' THEN 1 WHEN 'Medium' THEN 2 WHEN 'High' THEN 3 END ${order}`;
        } else {
            sql += " ORDER BY id DESC";
        }

        const rows = await all<any>(sql);
        return rows.map(this.mapRow);
    }

    async getById(id: string): Promise<TicketResponseDto | undefined> {
        const row = await get<any>(`SELECT * FROM Tickets WHERE id = ${Number(id)};`);
        return row ? this.mapRow(row) : undefined;
    }

    // ВІДМІННО: SQLi демонстрація (Search)
    async searchBySubject(query: string): Promise<TicketResponseDto[]> {
        // УВАГА: Навмисна вразливість до SQL-ін'єкцій для демонстрації в ЛР3
        const sql = `SELECT * FROM Tickets WHERE subject LIKE '%${query}%' ORDER BY id DESC LIMIT 50;`;
        console.log("[SQLi Demo]", sql);
        const rows = await all<any>(sql);
        return rows.map(this.mapRow);
    }

    // ВІДМІННО: Агрегація (COUNT/GROUP BY)
    async getStats() {
        const sql = `
            SELECT s.name as statusName, COUNT(t.id) as count 
            FROM Statuses s 
            LEFT JOIN Tickets t ON s.id = t.statusId 
            GROUP BY s.id;
        `;
        return await all(sql);
    }

    // ВІДМІННО: JOIN запит
    async getTicketWithDetails(id: string) {
        const sql = `
            SELECT t.id, t.subject, t.priority, t.message, 
                   u.name as authorName, u.email as authorEmail,
                   s.name as statusName, s.colorCode
            FROM Tickets t
            JOIN Users u ON t.authorId = u.id
            JOIN Statuses s ON t.statusId = s.id
            WHERE t.id = ${Number(id)};
        `;
        return await get(sql);
    }

    async create(data: CreateTicketDto): Promise<TicketResponseDto> {
        const result = await run(`
            INSERT INTO Tickets (authorId, subject, statusId, priority, message, createdAt)
            VALUES (${Number(data.authorId)}, '${escapeSqlString(data.subject)}', ${Number(data.statusId)}, '${escapeSqlString(data.priority)}', '${escapeSqlString(data.message)}', '${new Date().toISOString()}');
        `);
        return (await this.getById(result.lastID.toString()))!;
    }

    async update(id: string, data: UpdateTicketDto): Promise<TicketResponseDto | undefined> {
        const current = await this.getById(id);
        if (!current) return undefined;

        const next = { ...current, ...data };
        await run(`
            UPDATE Tickets
            SET authorId = ${Number(next.authorId)},
                subject = '${escapeSqlString(next.subject)}',
                statusId = ${Number(next.statusId)},
                priority = '${escapeSqlString(next.priority)}',
                message = '${escapeSqlString(next.message)}'
            WHERE id = ${Number(id)};
        `);

        return await this.getById(id);
    }

    async delete(id: string): Promise<boolean> {
        const result = await run(`DELETE FROM Tickets WHERE id = ${Number(id)};`);
        return result.changes > 0;
    }

    private mapRow(row: any): TicketResponseDto {
        return { 
            ...row, 
            id: row.id.toString(), 
            authorId: row.authorId.toString(),
            statusId: row.statusId.toString(),
            createdAt: row.createdAt ? new Date(row.createdAt) : undefined
        };
    }
}
export default new TicketRepository();
