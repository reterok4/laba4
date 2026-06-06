import repo from '../repositories/ticket.repository';
import { CreateTicketDto } from '../dtos/ticket.dto';
import { ApiError } from '../utils/ApiError';

class TicketService {
    async getAll(sId?: string, sort?: 'asc'|'desc') { return await repo.getAll(sId, sort); }
    async getById(id: string) {
        const t = await repo.getById(id);
        if (!t) throw new ApiError(404, 'NOT_FOUND', 'Ticket not found');
        return t;
    }
    async getDetails(id: string) {
        const t = await repo.getTicketWithDetails(id);
        if (!t) throw new ApiError(404, 'NOT_FOUND', 'Ticket not found');
        return t;
    }
    async getStats() { return await repo.getStats(); }
    async search(q: string) { return await repo.searchBySubject(q); }
    async create(d: CreateTicketDto) {
        if (!d.authorId || !d.subject || !d.statusId) throw new ApiError(400, 'VALIDATION_ERROR', 'Missing fields');
            return await repo.create({ ...d});
    }
    async delete(id: string) {
        if (!(await repo.delete(id))) throw new ApiError(404, 'NOT_FOUND', 'Ticket not found');
    }
}
export default new TicketService();