import express from 'express';

import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

import lastIdRoutes from './routes/last.js';
import failedIdsRoutes from './routes/failedIds.js';
import modelsRoutes from './routes/models.js';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.get('/lastid', (req, res) => {
	res.sendFile(path.join(__dirname, 'lastid.json')); // Ścieżka do pliku JSON
});

app.get('/lastid', (req, res) => {
	res.sendFile(path.join(__dirname, 'lastid.json'));
});

app.use('/failedIds', failedIdsRoutes);
app.use('/last', lastIdRoutes);
app.use('/models', modelsRoutes);

app.listen(PORT, () => {
	console.log(`Serwer działa na  http://127.0.0.1:${PORT}`);
});
