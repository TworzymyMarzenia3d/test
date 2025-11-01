import express from 'express';
import pool from './db.js'; // Importujemy skonfigurowany pool z db.js

const router = express.Router();

router.post('/save', async (req, res) => {
	const { failedId, origin } = req.body;

	// Walidacja danych
	if (!Array.isArray(failedId) || typeof origin !== 'string') {
		return res.status(400).send('Dane nie są poprawne. Oczekiwano tablicy ID oraz ciągu znaków dla origin.');
	}

	try {
		// Pobierz połączenie z puli
		const connection = await pool.getConnection();
		try {
			await connection.beginTransaction();

			// Przygotuj zapytanie do wstawiania wielu fail_id oraz origin
			const insertQuery = `
                INSERT INTO fail_ids (fail_id, origin)
                VALUES ?
                ON DUPLICATE KEY UPDATE origin = VALUES(origin)
            `;

			// Przygotuj wartości do wstawienia jako tablica tablic
			const values = failedId.map(id => [id, origin]);

			// Wykonaj zapytanie
			const [result] = await connection.query(insertQuery, [values]);

			
			await connection.commit();

			const [countResult] = await connection.query('SELECT COUNT(*) AS count FROM fail_ids');
			const totalRecords = countResult[0].count; // Łączna liczba rekordów

			console.log(`Dodano: ${failedId}. Origin: ${origin}. Licznik: ${totalRecords}`);
			res.status(200).json({ message: `Dodano: ${failedId}. Origin: ${origin}. Licznik: ${totalRecords}` });
		} catch (err) {
			// W przypadku błędu
			await connection.rollback();
			console.error('Błąd podczas wstawiania do bazy danych:', err);
			res.status(500).send('Błąd serwera podczas zapisywania danych.');
		} finally {
			if (connection) connection.release();
		}
	} catch (err) {
		console.error('Błąd połączenia z bazą danych:', err);
		res.status(500).send('Błąd serwera podczas łączenia z bazą danych.');
	}
});

export default router;
