import express from 'express';
import { processMissingTags } from '../translateAndAddTags.js';
import pool from './db.js';
const router = express.Router();



// Endpoint do zapisywania modelu
router.post('/save', async (req, res) => {
	const {
		origin_id,
		origin,
		name,
		images,
		category_name,
		category_id,
		description,
		public_url,
		license,
		author,
		author_url,
		date,
		date_fetched,
		tags,
		price,
		count_like,
		count_view,
		popularity_score,
	} = req.body;

	const connection = await pool.getConnection();

	try {
		
		if (tags.length > 0) {
		
			await processMissingTags(tags);
		} else {
			console.log('Brak tagów do przetworzenia.');
		}
		const imagesJson = JSON.stringify(images);
		// Zapisz model w tabeli `models`
		const [modelResult] = await connection.execute(
			`INSERT INTO models (
                origin_id, origin, name, images, category_name, category_id, 
                description, public_url, license, author, author_url, 
                date, date_fetched, price, count_like, count_view, popularity_score
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
			[
				origin_id,
				origin || 'unknown',
				name,
				imagesJson || null,
				category_name,
				category_id || null,
				description || '',
				public_url || '',
				license || 'Unknown',
				author || 'Anonymous',
				author_url || '',
				date,
				date_fetched || new Date().toISOString().slice(0, 19).replace('T', ' '),
				price || 0.0,
				count_like || 0,
				count_view || 0,
				popularity_score || 0,
			]
		);

		const modelId = modelResult.insertId; // ID zapisanego modelu

		// Tworzenie relacji między modelami a tagami
		if (tags.length > 0) {
			// console.log('Tworzenie relacji między modelami a tagami...');
			const tagInsertPromises = tags.map(async tag => {
				const [tagRow] = await connection.execute(`SELECT id FROM tags WHERE tag = ?`, [tag]);
				if (tagRow.length > 0) {
					const tagId = tagRow[0].id;
					await connection.execute(`INSERT INTO model_tags (model_id, tag_id) VALUES (?, ?)`, [modelId, tagId]);
				}
			});

			await Promise.all(tagInsertPromises);
		} else {
			console.log(`Model o ID: ${modelId} zapisany bez tagów.`);
		}

		console.log(`Model zapisany z ID: ${modelId}`);
		res.status(200).send(`Model zapisany pomyślnie z ID: ${modelId}`);
	} catch (error) {
		console.error('Błąd podczas zapisywania modelu:', error.message);
		res.status(500).send('Błąd serwera podczas zapisywania modelu.');
	} finally {
		if (connection) connection.release();
	}
});

export default router;
