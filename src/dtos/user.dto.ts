export type UserRole = 'Admin' | 'Client' | 'Support';

export interface CreateUserDto {
    name: string;
    email: string;
    role: UserRole;
}

export type UpdateUserDto = Partial<CreateUserDto>;

export interface UserResponseDto extends CreateUserDto {
    id: string;
    createdAt: Date;
}
