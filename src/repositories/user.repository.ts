import { all, get, run, escapeSqlString } from '../db/dbClient';
import { UserResponseDto } from '../dtos/user.dto';

class UserRepository {
    async getAll(): Promise<UserResponseDto[]> {
        const rows = await all<any>("SELECT * FROM Users ORDER BY id DESC;");
        return rows.map(this.mapRow);
    }

    async getById(id: string): Promise<UserResponseDto | undefined> {
        const row = await get<any>(`SELECT * FROM Users WHERE id = ${Number(id)};`);
        return row ? this.mapRow(row) : undefined;
    }

    async create(data: Omit<UserResponseDto, 'id'>): Promise<UserResponseDto> {
        const { name, email, role, createdAt } = data;
        const result = await run(`
            INSERT INTO Users (name, email, role, createdAt)
            VALUES ('${escapeSqlString(name)}', '${escapeSqlString(email)}', '${escapeSqlString(role)}', '${escapeSqlString(createdAt.toISOString())}');
        `);
        return (await this.getById(result.lastID.toString()))!;
    }

    async delete(id: string): Promise<boolean> {
        const result = await run(`DELETE FROM Users WHERE id = ${Number(id)};`);
        return result.changes > 0;
    }
    
    async getByEmail(email: string): Promise<UserResponseDto | undefined> {
    const row = await get<any>(`SELECT * FROM Users WHERE email = '${escapeSqlString(email)}';`);
    return row ? this.mapRow(row) : undefined;
}

    private mapRow(row: any): UserResponseDto {
        return { ...row, id: row.id.toString(), createdAt: new Date(row.createdAt) };
    }
}
export default new UserRepository();