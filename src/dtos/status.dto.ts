export interface CreateStatusDto {
    name: string;
    colorCode: string;
}

export type UpdateStatusDto = Partial<CreateStatusDto>;

export interface StatusResponseDto extends CreateStatusDto {
    id: string;
}
