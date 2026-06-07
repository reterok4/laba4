import { run } from './dbClient';
import { migrate } from './migrate';

export async function seed() {
    await migrate();
    const now = new Date().toISOString();

    console.log('Seeding Database...');

    await run(`INSERT OR IGNORE INTO Statuses (name, colorCode) VALUES ('New', '#2196F3');`);
    await run(`INSERT OR IGNORE INTO Statuses (name, colorCode) VALUES ('InProgress', '#FF9800');`);
    await run(`INSERT OR IGNORE INTO Statuses (name, colorCode) VALUES ('Resolved', '#4CAF50');`);

    await run(`INSERT OR IGNORE INTO Users (email, name, role, createdAt)
               VALUES ('admin@test.com', 'Admin User', 'Admin', '${now}');`);
    await run(`INSERT OR IGNORE INTO Users (email, name, role, createdAt)
               VALUES ('client@test.com', 'Client User', 'Client', '${now}');`);

    await run(`INSERT INTO Tickets (authorId, subject, statusId, priority, message, createdAt)
               SELECT 2, 'Internet is down', 1, 'High', 'Cannot connect to the network since morning.', '${now}'
               WHERE NOT EXISTS (
                   SELECT 1 FROM Tickets
                   WHERE authorId = 2
                     AND subject = 'Internet is down'
                     AND statusId = 1
                     AND priority = 'High'
                     AND message = 'Cannot connect to the network since morning.'
               );`);

    console.log('Seed completed');
}

if (require.main === module) {
    seed().catch((err) => {
        console.error('Seed error:', err);
        process.exit(1);
    });
}
