import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filePath = path.join(__dirname, '../lastid.json'); // Ścieżka do pliku JSON

router.post('/save', (req, res) => {
	const { token, lastID, offset } = req.body;

	fs.readFile(filePath, 'utf8', (err, data) => {
		if (err && err.code !== 'ENOENT') {
			return res.status(500).json({ message: 'Błąd odczytu pliku' });
		}

		let lastIds = [];
		if (data) {
			try {
				lastIds = JSON.parse(data); // Parsujemy istniejący JSON
			} catch (parseError) {
				return res.status(500).json({ message: 'Błąd parsowania JSON' });
			}
		}

		const index = lastIds.findIndex(item => item.token === token);
		if (index === -1) {
			return res.status(404).json({ message: 'Token nie istnieje' });
		}

		lastIds[index].lastID = lastID;
		if (offset !== undefined) {
			lastIds[index].offset = offset;
		}

		fs.writeFile(filePath, JSON.stringify(lastIds, null, 2), err => {
			if (err) {
				return res.status(500).json({ message: 'Błąd zapisu do pliku' });
			}
			return res.status(200).json({ message: 'Dane zaktualizowane pomyślnie' });
		});
	});
});

export default router;
