import repo from '../repositories/user.repository';
import { CreateUserDto } from '../dtos/user.dto';
import { ApiError } from '../utils/ApiError';

class UserService {
    async getAll() { return await repo.getAll(); }
    async getById(id: string) {
        const user = await repo.getById(id);
        if (!user) throw new ApiError(404, 'NOT_FOUND', 'User not found');
        return user;
    }
    async create(data: CreateUserDto) {
    if (!data.name || !data.email) throw new ApiError(400, 'VALIDATION_ERROR', 'Name and email required');
    
    // Перевіряємо, чи немає вже такого користувача
    const existing = await repo.getByEmail(data.email);
    if (existing) {
        throw new ApiError(409, 'CONFLICT', 'Користувач з таким email вже існує');
    }

    return await repo.create({ ...data, createdAt: new Date() });
}
    async delete(id: string) {
        if (!(await repo.delete(id))) throw new ApiError(404, 'NOT_FOUND', 'User not found');
    }
}
export default new UserService();