import { calculatePopularity } from '../utils/calculatePopularity.js';
import { getCategoryThingiverse } from '../utils/getCategoryThingiverse.js';
import { fetchExtraData } from '../utils/fetchExtraData.js';
import { assingCategory } from '../utils/assingCategory.js';
import { sendFailedIdtoBackend } from '../utils/sendFailedIdToBackend.js';
import { sendModelToDB } from '../utils/sendModelToDB.js';
import { sendLastIdToBackend } from '../utils/sendLastId.js';

const fetchLastData = async () => {
	try {
		const response = await fetch('http://127.0.0.1:3000/lastid');
		return await response.json(); // Zwraca dane JSON
	} catch (error) {
		console.error('Błąd ładowania pliku JSON:', error);
		return []; // W przypadku błędu zwróci pustą tablicę
	}
};
const processData = () => {
	const randomDelay = Math.floor(Math.random() * ((30 - 25) * 2 + 1)) / 2 + 25;

	setTimeout(() => window.location.reload(), randomDelay * 1000 * 60);
};

export const thingiverse = () => {
	const startBtn = document.querySelector('.button-start');
	const stopBtn = document.querySelector('.button-stop');

	const startValue = document.querySelector('.start-value');
	const stopValue = document.querySelector('.stop-value');
	const leftValue = document.querySelector('.left-value');

	const fetchSelect = document.querySelector('#token-select');

	processData();

	let isRunning = false;

	const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

	const runApp = async () => {
		const lastData = await fetchLastData();
		const selectedTokenIndex = parseInt(fetchSelect.value);
		const THINGIVERSE_TOKEN = `96a6971241d9afba0e7434c62f2815a2`;
		let lastId = lastData[selectedTokenIndex].lastID;
		let offset = lastData[selectedTokenIndex].offset;
		let failedAttempts = parseInt(sessionStorage.getItem('failedAttempts')) || 0; // Pobieramy
		stopValue.textContent = `${offset}`;
		isRunning = true;

		let i = lastId;
		for (; i <= offset; i++) {
			if (!isRunning) {
				lastId = i;
				console.log(`Aplikacja została zatrzymana, ostatni id to: ${lastId - 1}`);
				break;
			}
			startValue.textContent = `${i}`;
			leftValue.textContent = `${offset - i}`;

			const success = await fetchModel(i, THINGIVERSE_TOKEN);

			if (!success) {
				failedAttempts++;
				sessionStorage.setItem('failedAttempts', failedAttempts);
				console.warn(`Failed attempts: ${failedAttempts}/30`);
			} else {
				failedAttempts = 0; // Resetujemy licznik po udanym pobraniu
				sessionStorage.setItem('failedAttempts', failedAttempts); // Zapisuj
			}

			if (failedAttempts >= 30) {
				console.error(`Too many failed attemps. Script has been stop. ID: ${i}`);
				break;
			}

			sendLastIdToBackend(selectedTokenIndex, i);
			console.log('Zapisano ID.');
			await delay(1500);
		}
		isRunning = false;
		console.log(`Zakończno pobierannie danych na ID:${i - 1}`);
	};

	const fetchModel = async (index, apiToken) => {
		const url = `https://api.thingiverse.com/things/${index}?access_token=${apiToken}`;
		const origin = 'thingiverse';

		try {
			const response = await fetch(url);
			if (response.status === 429) {
				await sendFailedIdtoBackend([index]);
				throw new Error(`HTTP error! Status: 429`);
			}

			if (!response.ok) {
				if (response.status === 404) {
					return true;
				}
				if (response.status === 403) {
					return true;
				}
				throw new Error(`HTTP error! Status: ${response.status}`);
			}
			{
				const data = await response.json();

				if (!data.name) {
					await sendFailedIdtoBackend([index]);
					return;
				}

				const categories = await fetchExtraData(data.categories_url + `?access_token=${apiToken}`);
				const { id: categoryId } = categories[0];
				const originCategory = getCategoryThingiverse(categoryId);
				const { name: category_name, id: category_id } = assingCategory(originCategory);

				const tags = [...new Set(data.tags.map(tag => tag.name?.toLowerCase().trim() || null))];

				const timeDiff = Math.floor((new Date().getTime() - new Date(data.added).getTime()) / (1000 * 60 * 60 * 24));

				const popularityScore = calculatePopularity(data.like_count, data.view_count, tags.length, timeDiff);

				const model = {
					origin_id: `${data.id}`,
					origin: origin,
					name: data.name || null,
					images: data.zip_data.images || null,
					category_name: category_name,
					category_id: category_id,
					description: data.description_html || null,
					public_url: data.public_url || null,
					license: data.license || null,
					author: data.creator.name || null,
					author_url: data.creator.public_url || null,
					date: data.added || null,
					date_fetched: new Date().toISOString(),
					tags: tags,
					price: parseFloat(data.price?.value) || 0.0,
					count_like: parseInt(data.like_count) || 0,
					count_view: parseInt(data.view_count) || 0,
					popularity_score: parseInt(popularityScore) || 0,
				};

				await sendModelToDB(model);
				return true;
			}
		} catch (error) {
			if (error.message.includes('404')) {
				return true;
			}

			if (error.message.includes('403')) {
				return true;
			}

			await sendFailedIdtoBackend([index], origin);
			console.warn(`Dodano ID: ${index} do listy błędów. Wstrzymanie na 8 sekund...`);
			await delay(8000);
			return false;
		}
	};

	startBtn.addEventListener('click', runApp);
	stopBtn.addEventListener('click', () => {
		isRunning = false;
	});

	runApp();
};
