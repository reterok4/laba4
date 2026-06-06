import repo from '../repositories/status.repository';
import { CreateStatusDto } from '../dtos/status.dto';
import { ApiError } from '../utils/ApiError';

class StatusService {
    async getAll() { return await repo.getAll(); }
    async getById(id: string) {
        const s = await repo.getById(id);
        if (!s) throw new ApiError(404, 'NOT_FOUND', 'Status not found');
        return s;
    }
    async create(data: CreateStatusDto) { return await repo.create(data); }
    async delete(id: string) {
        if (!(await repo.delete(id))) throw new ApiError(404, 'NOT_FOUND', 'Status not found');
    }
}
export default new StatusService();