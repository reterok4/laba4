import express from 'express';
import path from 'path';

const app = express();
const PORT = 5500;
const publicDir = path.join(__dirname, '..', 'public');

app.use(express.static(publicDir));

app.listen(PORT, () => {
    console.log(`Frontend started http://localhost:${PORT}`);
});
