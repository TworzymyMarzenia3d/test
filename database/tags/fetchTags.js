import fs from 'fs';
import fetch from 'node-fetch';

const THINGIVERSE_API_URL = 'https://api.thingiverse.com/tags';
const THINGIVERSE_TOKEN = 'f1910f2b4f552d4746da5374b5354c96';
const TAGS_PER_PAGE = 50;
const TOTAL_PAGES = 10774;
const OUTPUT_FILE = './tagsEN.json';

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

const uniqueTags = new Set();

const fetchTags = async page => {
	const url = `${THINGIVERSE_API_URL}?access_token=${THINGIVERSE_TOKEN}&page=${page}&per_page=${TAGS_PER_PAGE}`;
	let attempts = 0;
	while (attempts < 5) {
		try {
			const response = await fetch(url);
			if (response.status === 429) {
				console.warn(`Limit zapytań osiągnięty na stronie ${page}. Oczekiwanie 10 sekund...`);
				await delay(10000);
				attempts++;
				continue;
			}
			if (!response.ok) {
				throw new Error(`Błąd HTTP: ${response.status}`);
			}
			const data = await response.json();
			return data.map(tag => tag.name.toLowerCase());
		} catch (error) {
			console.error(`Błąd na stronie ${page}: ${error.message}`);
			attempts++;
			await delay(5000);
		}
	}
	throw new Error(`Nie udało się pobrać strony ${page} po ${attempts} próbach.`);
};

const fetchAllTags = async () => {
	for (let page = 1; page <= TOTAL_PAGES; page++) {
		console.log(`Pobieranie strony ${page} z ${TOTAL_PAGES}...`);
		try {
			const tags = await fetchTags(page);

			tags.forEach(tag => uniqueTags.add(tag));

			console.log(`Pobrano stronę ${page}: ${tags.length} tagów.`);
			console.log(`Łącznie unikalnych tagów: ${uniqueTags.size}`);

			fs.writeFileSync(OUTPUT_FILE, JSON.stringify(Array.from(uniqueTags), null, 2), 'utf-8');
		} catch (error) {
			console.error(`Błąd na stronie ${page}: ${error.message}`);
		}
		await delay(1250);
	}
};

const run = async () => {
	try {
		await fetchAllTags();
		console.log(`Łącznie zapisano ${uniqueTags.size} unikalnych tagów do pliku ${OUTPUT_FILE}.`);
	} catch (error) {
		console.error(`Błąd główny: ${error.message}`);
	}
};

run();
