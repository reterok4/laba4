import repo from '../repositories/ticket-message.repository';
import { CreateTicketMessageDto } from '../dtos/ticket-message.dto';
import { ApiError } from '../utils/ApiError';

class TicketMessageService {
    async getAllByTicket(tId: string) { return await repo.getAllByTicketId(tId); }
    async create(d: CreateTicketMessageDto) {
        if (!d.ticketId || !d.authorId || !d.text) throw new ApiError(400, 'VALIDATION_ERROR', 'Missing fields');
        return await repo.create({ ...d, createdAt: new Date() });
    }
    async delete(id: string) {
        if (!(await repo.delete(id))) throw new ApiError(404, 'NOT_FOUND', 'Message not found');
    }
}
export default new TicketMessageService();