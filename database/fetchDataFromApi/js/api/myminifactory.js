// 		try {
// 			const response = await fetch(url);
// 			if (!response.ok) {
// 				throw new Error(`HTTP error! Status: ${response.status}`);
// 			}
// 			const data = await response.json();
// 			console.log(data);

// 			const authorUrl = await fetchExtraData(`${BASE_URL}/users/${data.designer.username}?key=${MYMINIFACTORY_APIKEY}`);

// 			const getMainCategory = category => {
// 				if (category.parent === null) {
// 					return category;
// 				}
// 				return getMainCategory(category.parent);
// 			};

// 			const { id: originCategoryId } = getMainCategory(data.categories.items[0]);

// 			const originCategoryName = getCategoryMMF(originCategoryId);
// 			console.log(originCategoryName);
// 			const { name: category_name, id: category_id } = assingCategory(originCategoryName);

// 			const countLike=data.likes || null
// 			const countViews=data.views || null
// 			const popularityScore = calculatePopularity(countLike,countViews);

// 			const model = {
// 				origin_id:  `${data.id}`,
// 				origin: 'myminifactory',
// 				name: data.name,
// 				images: data.images || null,

// 				category_name: category_name,
// 				category_id: category_id,

// 				description: data.description_html || '',
// 				public_url: data.url,
// 				license: data.license,
// 				author: data.designer.username,
// 				author_url: authorUrl.profile_url,
// 				date: data.published_at,
// 				date_fetched: new Date().toISOString(),
// 				tags: data.tags,

// 				price: data.price?.value || null,
// 				count_like:countLike,
// 				count_views: countViews,
// 				popularity_score: popularityScore,
// 			};

// 			console.log(model);
// 		} catch (error) {
// 			console.error(`Error info:${error} ID: ${index}`);
// 		}
// 	};

// 	startBtn.addEventListener('click', runApp);
// 	stopBtn.addEventListener('click', () => {
// 		isRunning = false;
// 	});
// };

import { calculatePopularity } from '../utils/calculatePopularity.js';
import { getCategoryMMF } from '../utils/getCategoryMMF.js';
import { fetchExtraData } from '../utils/fetchExtraData.js';
import { assingCategory } from '../utils/assingCategory.js';
import { sendLastIdToBackend } from '../utils/sendLastId.js';
import { sendModelToDB } from '../utils/sendModelToDB.js';

const fetchLastData = async () => {
	try {
		const response = await fetch('http://127.0.0.1:3000/lastid');
		return await response.json(); // Zwraca dane JSON
	} catch (error) {
		console.error('Błąd ładowania pliku JSON:', error);
		return []; // W przypadku błędu zwróci pustą tablicę
	}
};
// const processData = () => {
// 	const randomDelay = Math.floor(Math.random() * ((30 - 25) * 2 + 1)) / 2 + 25;

// 	setTimeout(() => window.location.reload(), randomDelay * 1000 * 60);
// };

export const myminifactory = () => {
	const startBtn = document.querySelector('.button-start');
	const stopBtn = document.querySelector('.button-stop');
	const startValue = document.querySelector('.start-value');
	const stopValue = document.querySelector('.stop-value');
	const leftValue = document.querySelector('.left-value');
	const MYMINIFACTORY_APIKEY = `480dad7a-a01f-4548-ade4-a50b4fc315ea`;
	const fetchSelect = document.querySelector('#token-select');

	let isRunning = false;
	let modelsArr = [];

	const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

	const runApp = async () => {
		const lastData = await fetchLastData();
		const selectedTokenIndex = parseInt(fetchSelect.value);
		let lastId = lastData[selectedTokenIndex].lastID;
		let offset = lastData[selectedTokenIndex].offset;

		stopValue.textContent = `${offset}`;
		isRunning = true;

		let i = lastId;
		let i2;
		let i3;
		let i4;
		let i5;
		let i6;
		let i7;
		let i8;
		let i9;
		let i10;
		let i11;
		let i12;
		let i13;
		let i14;
		let i15;
		let i16;
		let i17;
		let i18;
		let i19;
		let i20;
		let i21;
		let i22;
		let i23;
		let i24;
		let i25;
		let i26;
		let i27;
		let i28;
		let i29;
		let i30;
		let i31;
		let i32;
		let i33;
		let i34;
		let i35;
		let i36;
		let i37;
		let i38;
		let i39;
		let i40;
		let i41;
		let i42;
		let i43;
		let i44;
		let i45;
		let i46;
		let i47;
		let i48;
		let i49;
		let i50;

		for (; i <= offset; i += 50) {
			if (!isRunning) {
				console.log(`Aplikacja została zatrzymana, ostatni id to: ${lastId - 1}`);
				break;
			}

			i2 = i + 1;
			i3 = i2 + 1;
			i4 = i3 + 1;
			i5 = i4 + 1;
			i6 = i5 + 1;
			i7 = i6 + 1;
			i8 = i7 + 1;
			i9 = i8 + 1;
			i10 = i9 + 1;
			i11 = i10 + 1;
			i12 = i11 + 1;
			i13 = i12 + 1;
			i14 = i13 + 1;
			i15 = i14 + 1;
			i16 = i15 + 1;
			i17 = i16 + 1;
			i18 = i17 + 1;
			i19 = i18 + 1;
			i20 = i19 + 1;
			i21 = i20 + 1;
			i22 = i21 + 1;
			i23 = i22 + 1;
			i24 = i23 + 1;
			i25 = i24 + 1;
			i26 = i25 + 1;
			i27 = i26 + 1;
			i28 = i27 + 1;
			i29 = i28 + 1;
			i30 = i29 + 1;
			i31 = i30 + 1;
			i32 = i31 + 1;
			i33 = i32 + 1;
			i34 = i33 + 1;
			i35 = i34 + 1;
			i36 = i35 + 1;
			i37 = i36 + 1;
			i38 = i37 + 1;
			i39 = i38 + 1;
			i40 = i39 + 1;
			i41 = i40 + 1;
			i42 = i41 + 1;
			i43 = i42 + 1;
			i44 = i43 + 1;
			i45 = i44 + 1;
			i46 = i45 + 1;
			i47 = i46 + 1;
			i48 = i47 + 1;
			i49 = i48 + 1;
			i50 = i49 + 1;
			startValue.textContent = `${i}`;
			leftValue.textContent = `${offset - i}`;

			await Promise.all([
				fetchModel(i),
				fetchModel(i2),
				fetchModel(i3),
				fetchModel(i4),
				fetchModel(i5),
				fetchModel(i6),
				fetchModel(i7),
				fetchModel(i8),
				fetchModel(i9),
				fetchModel(i10),
				fetchModel(i11),
				fetchModel(i12),
				fetchModel(i13),
				fetchModel(i14),
				fetchModel(i15),
				fetchModel(i16),
				fetchModel(i17),
				fetchModel(i18),
				fetchModel(i19),
				fetchModel(i20),
				fetchModel(i21),
				fetchModel(i22),
				fetchModel(i23),
				fetchModel(i24),
				fetchModel(i25),
				fetchModel(i26),
				fetchModel(i27),
				fetchModel(i28),
				fetchModel(i29),
				fetchModel(i30),
				fetchModel(i31),
				fetchModel(i32),
				fetchModel(i33),
				fetchModel(i34),
				fetchModel(i35),
				fetchModel(i36),
				fetchModel(i37),
				fetchModel(i38),
				fetchModel(i39),
				fetchModel(i40),
				fetchModel(i41),
				fetchModel(i42),
				fetchModel(i43),
				fetchModel(i44),
				fetchModel(i45),
				fetchModel(i46),
				fetchModel(i47),
				fetchModel(i48),
				fetchModel(i49),
				fetchModel(i50),
			]);
			console.log(modelsArr);
			console.log(`Zakres id: ${i} - ${i50}. Pobrano ${modelsArr.length} modeli`);
			await delay(50);
			sendLastIdToBackend(selectedTokenIndex, i);
			modelsArr = [];
		}
		isRunning = false;
		console.log(`Zakończno pobierannie danych na ID:${i - 1}`);
	};

	const fetchModel = async index => {
		const apiToken = `480dad7a-a01f-4548-ade4-a50b4fc315ea`;
		const BASE_URL = 'https://www.myminifactory.com/api/v2';
		const url = `${BASE_URL}/objects/${index}?key=${apiToken}`;

		try {
			const response = await fetch(url);
			if (response.status === 429) {
				throw new Error(`HTTP error! Status: 429`);
			}

			if (!response.ok) {
				if (response.status === 404) {
					console.warn('Błąd 404');
					return;
				}
				if (response.status === 403) {
					console.warn('Błąd 403');
					return;
				}
				throw new Error(`HTTP error! Status: ${response.status}`);
			}
			{
				const data = await response.json();

				if (!data.name) {
					return;
				}
				const authorUrl = await fetchExtraData(`${BASE_URL}/users/${data.designer.username}?key=${apiToken}`);

				const getMainCategory = category => {
					if (category.parent === null) {
						return category;
					}
					return getMainCategory(category.parent);
				};

				const { id: originCategoryId } = getMainCategory(data.categories.items[0]);

				const originCategoryName = getCategoryMMF(originCategoryId);

				const { name: category_name, id: category_id } = assingCategory(originCategoryName);

				const tags = [...new Set(data.tags.map(tag => tag.toLowerCase().trim() || null))];

				const timeDiff = Math.floor(
					(new Date().getTime() - new Date(data.published_at).getTime()) / (1000 * 60 * 60 * 24)
				);
				const countLike = data.likes || null;
				const countViews =parseInt(data.views) || null;

				const popularityScore = calculatePopularity(countLike, countViews, tags.length, timeDiff);

				const model = {
					origin_id: `${data.id}`,
					origin: 'myminifactory',
					name: data.name || null,
					images: data.images || null,
					category_name: category_name,
					category_id: category_id,
					description: data.description_html || null,
					public_url: data.url || null,
					license: data.license || null,
					author: data.designer.username || null,
					author_url: authorUrl.profile_url || null,
					date: data.published_at || null,
					date_fetched: new Date().toISOString(),

					tags: tags,
					price: parseFloat(data.price?.value * 100) || 0.0,
					count_like: countLike,
					count_views: countViews,
					popularity_score: parseInt(popularityScore) || 0,
				};
				modelsArr.push(model);
				await sendModelToDB(model);
			}
		} catch (error) {
			if (error.message.includes('404')) {
				console.warn('Błąd 404');
				return;
			}

			if (error.message.includes('403')) {
				console.warn('Błąd 403');
				return;
			}
		}
	};

	startBtn.addEventListener('click', runApp);
	stopBtn.addEventListener('click', () => {
		isRunning = false;
	});

	runApp();
};
// SELECT *
// FROM tags
// WHERE created_at >= '2025-01-21 00:00:00'
// ORDER BY created_at DESC;
