import mysql from 'mysql2/promise';

// Konfiguracja lokalnej bazy danych
const localDB = mysql.createPool({
	host: 'localhost',
	user: 'root',
	password: '',
	database: 'pliki3d_db',
	waitForConnections: true,
	connectionLimit: 10,
});

// Konfiguracja nowej bazy lokalnej
const remoteDB = mysql.createPool({
	host: 'srv1628.hstgr.io',
	user: 'u241037880_username',
	password: 'eZLBMR~|5$EDtmxvBJTL',
	database: 'u241037880_name',
	waitForConnections: true,
	connectionLimit: 10,
});

const BATCH_SIZE_MODELS = 2500; // Dla models
const BATCH_SIZE_TAGS = 50000; // Dla model_tags

// Funkcja do pobrania liczby rekordów przed migracją
async function getTotalRows(tableName) {
	const [rows] = await localDB.query(`SELECT COUNT(*) as count FROM ${tableName}`);
	return rows[0].count;
}

// Migracja tabeli "tags" z licznikiem postępu
async function migrateTags() {
	try {
		console.log('🔄 Rozpoczynam migrację tabeli tags...');

		const totalRows = await getTotalRows('tags');
		console.log(`Do przeniesienia: ${totalRows} tagów`);

		let offset = 0;
		let migrated = 0;

		while (true) {
			const [rows] = await localDB.query(`SELECT id, tag, tag_pl FROM tags LIMIT ? OFFSET ?`, [
				BATCH_SIZE_TAGS,
				offset,
			]);

			if (rows.length === 0) break;

			const values = rows.map(row => [row.id, row.tag, row.tag_pl]);

			await remoteDB.query(
				`INSERT INTO tags (id, tag, tag_pl)
                 VALUES ?
                 ON DUPLICATE KEY UPDATE tag_pl = VALUES(tag_pl)`,
				[values]
			);

			migrated += rows.length;
			console.log(`Postęp: ${migrated}/${totalRows} (${((migrated / totalRows) * 100).toFixed(2)}%)`);

			offset += BATCH_SIZE_TAGS;
		}
	} catch (error) {
		console.error('Błąd podczas migracji tabeli tags:', error.message);
	}
}

const normalizeImages = (images, origin) => {
	try {
		if (!images) return JSON.stringify([]);

		const parsedImages = typeof images === 'string' ? JSON.parse(images) : images;

		switch (origin.toLowerCase()) {
			case 'thingiverse':
				return JSON.stringify(parsedImages.map(img => img.url));

			case 'myminifactory':
				return JSON.stringify(parsedImages.map(img => img.original?.url).filter(url => url));

			case 'cults3d':
				return JSON.stringify(parsedImages.map(img => img.imageUrl));

			case 'printables':
			case 'makerworld':
				return JSON.stringify(parsedImages);

			default:
				return JSON.stringify([]);
		}
	} catch (error) {
		console.error(`Błąd podczas parsowania images dla ${origin}:`, error.message);
		return JSON.stringify([]);
	}
};

const assignLicense = (license, origin) => {
	if (!license) return 'Unknown';

	const normalizeLicense = license.toLowerCase();

	if (normalizeLicense === 'unknown' && origin === 'makerworld') {
		return 'Creative Commons Attribution-Noncommercial-Share Alike';
	}

	return license;
};

// Migracja tabeli "models" z licznikiem postępu
async function migrateModels() {
	try {
		console.log('Rozpoczynam migrację tabeli models...');

		const totalRows = await getTotalRows('models');
		console.log(`Do przeniesienia: ${totalRows} modeli`);

		let offset = 0;
		let migrated = 0;

		while (true) {
			const [rows] = await localDB.query(
				`SELECT id, origin, name, images, category_id, description, public_url, 
                license, author, price, popularity_score 
                FROM models LIMIT ? OFFSET ?`,
				[BATCH_SIZE_MODELS, offset]
			);

			if (rows.length === 0) break;

			const values = rows.map(row => [
				row.id,
				row.origin || 'unknown',
				row.name,
				// row.images ? normalizeImages(row.images, row.origin) : JSON.stringify([]),
				row.images || '[]',
				row.category_id || 1,
				row.description || null,
				row.public_url || null,
				// assignLicense(row.license,row.origin)||'Unknown',
				row.license || 'Unknown',
				row.author || 'Anonymous',
				row.price || 0.0,
				Math.max(row.popularity_score || 101, 101),
			]);

			await remoteDB.query(
				`INSERT INTO models (
                    id, origin, name, images, category_id, description, 
                    public_url, license, author, price, popularity_score
                ) VALUES ?
                ON DUPLICATE KEY UPDATE 
                    name=VALUES(name), 
                    images=VALUES(images), 
                    category_id=VALUES(category_id),
                    description=VALUES(description), 
                    public_url=VALUES(public_url),
                    price=VALUES(price), 
                    popularity_score=VALUES(popularity_score)`,
				[values]
			);

			migrated += rows.length;
			console.log(`Postęp: ${migrated}/${totalRows} (${((migrated / totalRows) * 100).toFixed(2)}%)`);

			offset += BATCH_SIZE_MODELS;
		}
	} catch (error) {
		console.error('Błąd podczas migracji tabeli models:', error.message);
	}
}

// Migracja tabeli "model_tags" z licznikiem postępu
async function migrateModelTags() {
	try {
		console.log('Rozpoczynam migrację tabeli model_tags...');

		const totalRows = await getTotalRows('model_tags');
		console.log(`Do przeniesienia: ${totalRows} powiązań modeli z tagami`);

		let offset = 0;
		let migrated = 0;

		while (true) {
			const [rows] = await localDB.query(`SELECT model_id, tag_id FROM model_tags LIMIT ? OFFSET ?`, [
				BATCH_SIZE_TAGS,
				offset,
			]);

			if (rows.length === 0) break;

			const values = rows.map(row => [row.model_id, row.tag_id]);

			await remoteDB.query(`INSERT IGNORE INTO model_tags (model_id, tag_id) VALUES ?`, [values]);

			migrated += rows.length;
			console.log(`Postęp: ${migrated}/${totalRows} (${((migrated / totalRows) * 100).toFixed(2)}%)`);

			offset += BATCH_SIZE_TAGS;
		}
	} catch (error) {
		console.error('Błąd podczas migracji tabeli model_tags:', error.message);
	}
}

// Funkcja uruchamiająca całą migrację z podglądem postępu
async function runMigrations() {
	try {
		await migrateTags();
		await migrateModels();
		await migrateModelTags();
		console.log('Migracja zakończona pomyślnie!');
	} catch (error) {
		console.error('Błąd podczas migracji:', error.message);
	} finally {
		await localDB.end();
		await remoteDB.end();
	}
}

runMigrations();
