import pkg from '@google-cloud/translate';
const { TranslationServiceClient } = pkg;
import pool from './routes/db.js';

process.env.GOOGLE_APPLICATION_CREDENTIALS = './translationKey.json';

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
// Funkcja do tłumaczenia tagów za pomocą Google Translate API

const translateTags = async tags => {
	const client = new TranslationServiceClient();


	const location = 'global';
	const projectId = await client.getProjectId();
	const parent = `projects/${projectId}/locations/${location}`;

	try {
		const [response] = await client.translateText({
			parent,
			contents: tags,
			targetLanguageCode: 'pl',
			mimeType: 'text/plain',
		});

		// Zwróć przetłumaczone teksty
		return response.translations.map(translation => translation.translatedText);
	} catch (error) {
		console.error('Error during translation:', error.message);
		throw error;
	}
};

// Funkcja do sprawdzania brakujących tagów w bazie danych
const getMissingTags = async tags => {
	const connection = await pool.getConnection();

	try {
		const placeholders = tags.map(() => '?').join(',');
		const [rows] = await connection.execute(`SELECT tag FROM tags WHERE tag IN (${placeholders})`, tags);

		const existingTags = rows.map(row => row.tag);
		const missingTags = tags.filter(tag => !existingTags.includes(tag));

		return missingTags;
	} catch (error) {
		console.error('Error checking missing tags:', error.message);
		throw error;
	} finally {
	 connection.release();
	}
};

// Funkcja do dodawania brakujących tagów do bazy
const addMissingTagsToDatabase = async (tags, batchSize = 100) => {
	const connection = await pool.getConnection();

	try {
		for (let start = 0; start < tags.length; start += batchSize) {
			const batch = tags.slice(start, start + batchSize);

			try {
				const translatedTags = await translateTags(batch);

				for (let i = 0; i < batch.length; i++) {
					const tag = batch[i];
					const tagPl = translatedTags[i];
					if (!tag || !tagPl) {
						console.error(`Skipping empty tag at index ${i}`);
						continue;
					}
					await connection.execute(
						`INSERT INTO tags (tag, tag_pl) VALUES (?, ?) ON DUPLICATE KEY UPDATE tag_pl = VALUES(tag_pl)`,
						[tag, tagPl]
					);

					console.log(`Added: ${tag} -> ${tagPl}`);
				}

				console.log(`Batch ${start / batchSize + 1} processed (${batch.length} tags)`);
			} catch (error) {
				console.error(`Error translating batch ${start / batchSize + 1}:`, error.message);
				start -= batchSize; 
				await delay(5000);
			}

			await delay(1000);
		}

		console.log('All missing tags added to the database!');
	} catch (error) {
		console.error('Error adding tags to the database:', error.message);
		throw error;
	} finally {
		if (connection) connection.release(); 
	}
};

// Funkcja główna do przetwarzania brakujących tagów
export const processMissingTags = async tags => {
	try {
		const missingTags = await getMissingTags(tags);

		if (missingTags.length === 0) {
			// console.log('Brak tagóww.');
			return;
		}

		console.log(`Found ${missingTags.length} missing tags. Starting translation and insertion...`);
		await addMissingTagsToDatabase(missingTags, 100);
	} catch (error) {
		console.error('Error processing missing tags:', error.message);
	}
};
