CREATE TABLE IF NOT EXISTS Tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    authorId INTEGER NOT NULL,
    subject TEXT NOT NULL,
    statusId INTEGER NOT NULL,
    priority TEXT NOT NULL CHECK(priority IN ('Low', 'Medium', 'High')),
    message TEXT NOT NULL,
    createdAt TEXT NOT NULL,
    FOREIGN KEY (authorId) REFERENCES Users(id) ON DELETE RESTRICT,
    FOREIGN KEY (statusId) REFERENCES Statuses(id) ON DELETE RESTRICT
);