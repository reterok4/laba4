import { all, run, escapeSqlString, get } from '../db/dbClient';
import { TicketMessageResponseDto } from '../dtos/ticket-message.dto';

class TicketMessageRepository {
    async getAllByTicketId(ticketId: string): Promise<TicketMessageResponseDto[]> {
        const rows = await all<any>(`SELECT * FROM TicketMessages WHERE ticketId = ${Number(ticketId)} ORDER BY createdAt ASC;`);
        return rows.map(this.mapRow);
    }

    async create(data: Omit<TicketMessageResponseDto, 'id' | 'updatedAt'>): Promise<TicketMessageResponseDto> {
        const result = await run(`
            INSERT INTO TicketMessages (ticketId, authorId, text, createdAt)
            VALUES (${Number(data.ticketId)}, ${Number(data.authorId)}, '${escapeSqlString(data.text)}', '${data.createdAt.toISOString()}');
        `);
        const row = await get<any>(`SELECT * FROM TicketMessages WHERE id = ${result.lastID};`);
        return this.mapRow(row!);
    }

      async delete(id: string): Promise<boolean> {
        const result = await run(`DELETE FROM TicketMessages WHERE id = ${Number(id)};`);
        return result.changes > 0;
    }


    private mapRow(row: any): TicketMessageResponseDto {
        return {
            ...row,
            id: row.id.toString(),
            ticketId: row.ticketId.toString(),
            authorId: row.authorId.toString(),
            createdAt: new Date(row.createdAt),
            updatedAt: row.updatedAt ? new Date(row.updatedAt) : undefined
        };
    }
}
export default new TicketMessageRepository();