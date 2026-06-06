// src/db/seed.ts
import { run } from './dbClient';
import { migrate } from './migrate';

export async function seed() {
    // 1. Спочатку виконуємо міграції для створення таблиць
    await migrate();
    const now = new Date().toISOString();

    console.log("Seeding Database...");
    
    // 2. Вставка статусів
    await run(`INSERT OR IGNORE INTO Statuses (name, colorCode) VALUES ('New', '#2196F3');`);
    await run(`INSERT OR IGNORE INTO Statuses (name, colorCode) VALUES ('InProgress', '#FF9800');`);
    await run(`INSERT OR IGNORE INTO Statuses (name, colorCode) VALUES ('Resolved', '#4CAF50');`);

    // 3. Вставка користувачів[cite: 11]
    // Використовуємо явні email для перевірки унікальності[cite: 11]
    await run(`INSERT OR IGNORE INTO Users (email, name, role, createdAt) 
               VALUES ('admin@test.com', 'Admin User', 'Admin', '${now}');`);
    await run(`INSERT OR IGNORE INTO Users (email, name, role, createdAt) 
               VALUES ('client@test.com', 'Client User', 'Client', '${now}');`);

    // 4. Вставка тікетів[cite: 11]
    // Важливо: authorId має відповідати ID користувача в базі[cite: 11]
    // Якщо ID в таблиці Users - автоінкремент, то 1 і 2 - це коректні ID[cite: 11]
    await run(`INSERT OR IGNORE INTO Tickets (authorId, subject, statusId, priority, message, createdAt) 
               VALUES (2, 'Internet is down', 1, 'High', 'Cannot connect to the network since morning.', '${now}');`);

    console.log("Seed completed");
}

// Виклик функції для запуску[cite: 11]
seed().catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
});