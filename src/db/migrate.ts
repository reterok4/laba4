import fs from 'fs';
import path from 'path';
import { run, all } from './dbClient';

export async function migrate() {
    await run("PRAGMA foreign_keys = ON;");
    await run(`CREATE TABLE IF NOT EXISTS schema_migrations (id INTEGER PRIMARY KEY, filename TEXT NOT NULL UNIQUE, appliedAt TEXT NOT NULL);`);
    
    const dir = path.join(__dirname, 'migrations');
    const files = fs.readdirSync(dir).filter(f => f.endsWith('.sql')).sort();
    const applied = new Set((await all<{filename: string}>("SELECT filename FROM schema_migrations")).map(r => r.filename));

    for (const f of files) {
        if (applied.has(f)) continue;
        const sqls = fs.readFileSync(path.join(dir, f), 'utf8').split(';').map(s => s.trim()).filter(Boolean);
        for (const sql of sqls) await run(sql);
        await run(`INSERT INTO schema_migrations (filename, appliedAt) VALUES ('${f}', '${new Date().toISOString()}')`);
    }
}