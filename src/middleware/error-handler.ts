import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';

export const errorHandler = (err: any, req: Request, res: Response, _next: NextFunction) => {
    void _next;
    const msg = String(err?.message || err);

    if (msg.includes('UNIQUE constraint failed')) {
        return res.status(409).json({ error: { code: 'CONFLICT', message: 'Унікальне обмеження порушено' } });
    }

    if (msg.includes('NOT NULL constraint failed') || msg.includes('CHECK constraint failed')) {
        return res.status(400).json({ error: { code: 'BAD_REQUEST', message: 'Невалідні дані' } });
    }

    if (err instanceof ApiError) {
        return res.status(err.status).json({ error: { code: err.code, message: err.message, details: err.details } });
    }

    console.error('Unhandled error:', err);
    return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Помилка сервера' } });
};
