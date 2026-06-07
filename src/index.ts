import express from 'express';
import ticketRoutes from './routes/ticket.routes';
import userRoutes from './routes/user.routes';
import statusRoutes from './routes/status.routes';
import messageRoutes from './routes/ticket-message.routes';
import { errorHandler } from './middleware/error-handler';
import { corsMiddleware } from './middleware/cors.middleware';
import { seed } from './db/seed';

const app = express();
const PORT = 3000;
app.use(express.json());
app.use(corsMiddleware);

async function bootstrap() {
    await seed();

    app.use('/api/tickets', ticketRoutes);
    app.use('/api/users', userRoutes);
    app.use('/api/statuses', statusRoutes);
    app.use('/api/messages', messageRoutes);
    app.use(errorHandler);
    app.listen(PORT, () => console.log(`API started http://localhost:${PORT}`));
}
bootstrap().catch(console.error);
