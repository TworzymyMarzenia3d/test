import puppeteer from 'puppeteer';

import { assingCategory } from '../../js/utils/assingCategory.js';
import { calculatePopularity } from '../../js/utils/calculatePopularity.js';
import { sendLastIdToBackend } from '../../js/utils/sendLastId.js';
import { sendFailedIdtoBackend } from '../../js/utils/sendFailedIdToBackend.js';
import { sendModelToDB } from '../../js/utils/sendModelToDB.js';

const fetchLastData = async () => {
	try {
		const response = await fetch('http://127.0.0.1:3000/lastid');
		return await response.json(); // Zwraca dane JSON
	} catch (error) {
		console.error('Błąd ładowania pliku JSON:', error);
		return []; // W przypadku błędu zwróci pustą tablicę
	}
};

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const origin = 'makerworld';

const runApp = async () => {
	const lastData = await fetchLastData();
	const tokenIndex = parseInt(lastData.length - 1);
	let lastId = lastData[tokenIndex].lastID;
	let offset = lastData[tokenIndex].offset;
	const startTime = new Date().toISOString();
	let currentTime;
	let durationTime;
	let failedAttempts = 0;
	// cfd0d1e6950af54a5b83d1863bf39962
	let i = lastId;
	let i2, i3;
	const browser = await puppeteer.launch({
		headless: true,
		args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-blink-features=AutomationControlled'],
	});
	for (; i >= offset; i -= 3) {
		i2 = i - 1;
		i3 = i2 - 1;
		currentTime = new Date().toISOString();
		durationTime = parseFloat(
			((new Date(currentTime).getTime() - new Date(startTime).getTime()) / 1000 / 60).toFixed(2)
		);
		let processedCount = lastId - i + 1;
		let avgTimePerID = parseFloat(((durationTime / processedCount) * 60).toFixed(2));
		console.log(`--------------------------------`);
		console.log(`Current ID: ${parseInt(i)}. ${processedCount} IDs in ${durationTime} min, AVG: ${avgTimePerID}s/ID`);
		sendLastIdToBackend(tokenIndex, i);
		const success = await Promise.all([
			scrapeModel(i, browser),
			(async () => {
				await delay(Math.floor(Math.random() * (1000 - 500) + 500));
				return scrapeModel(i2, browser);
			})(),
			(async () => {
				await delay(Math.floor(Math.random() * (1000 - 500) + 500));
				return scrapeModel(i3, browser);
			})(),
		]);
		if (!success) {
			failedAttempts++;
			console.warn(`Failed attempts: ${failedAttempts}/20`);
		} else {
			failedAttempts = 0;
		}

		if (failedAttempts >= 20) {
			console.error(`Too many failed attemps. Script has been stop. ID: ${i}`);
			break;
		}
	}
	await browser.close();
};

const scrapeModel = async (id, browser) => {
	const page = await browser.newPage();

	await page.setUserAgent(
		'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
	);

	try {
		await page.goto(`https://makerworld.com/en/models/${id}`, { waitUntil: 'domcontentloaded' });
		await page.evaluate(() => window.scrollBy(0, window.innerHeight));
		const isDeleted = await page.$('div.mw-css-1vmi2y6');
		if (isDeleted) {
			console.warn(`Model ${id} doesn't exist.`);

			return true;
		}

		let name;
		try {
			name = await page.$eval('h1', el => el.innerText.trim());
			
		} catch (error) {
			console.warn(`Model ${id} is missing a name - skipping.`);
			return false;
		}
		


		const images = await page.$$eval('div.photo_show img', imgs =>
			imgs
				.map(img => img.src)
				.filter(src => !src.includes('arrow_left') && !src.includes('arrow_right') && src.includes('w_1000'))
		);

		const categoryMW = await page.$eval('a.mw-css-lsawni > span', el => el.innerText.trim());
		const { name: category_name, id: category_id } = assingCategory(categoryMW);

		const descriptionHtml = await page.evaluate(() => {
			const descriptionContainer = document.querySelector('div.rich_text_show');
			if (descriptionContainer) {
				const unwantedElements = descriptionContainer.querySelectorAll(
					'div.boostmeroot, figure.image, img, img.image_resized'
				);
				unwantedElements.forEach(el => el.remove());
				const elementsWithStyle = descriptionContainer.querySelectorAll('[style]');
				elementsWithStyle.forEach(el => el.removeAttribute('style'));
				let cleanedHtml = descriptionContainer.innerHTML.trim();
				cleanedHtml = cleanedHtml.replace(/\n\s*\n/g, '').trim();
				return cleanedHtml.length > 0 ? cleanedHtml : null;
			}
			return null;
		});

		const license = await page.evaluate(() => {
			const licenseElement = document.querySelector('div.mw-css-1g8otzh > div:nth-child(1) > div a');
			return licenseElement ? licenseElement.innerText.trim() : 'Standard Digital File License';
		});

		const author = await page.$eval('div.mw-css-6yxps5 > span.user_name', el => el.innerText.trim());

		const authorUrl = await page.evaluate(() => {
			const authorElement = document.querySelector('div.person-wrap.mw-css-rdk02k a.user_link');
			return authorElement ? `https://makerworld.com${authorElement.getAttribute('href')}` : null;
		});

		const rawDate = await page.$eval('div.mw-css-m3gxdg', el => el.innerText.trim().replace('Released ', ''));
		const isValidDateFormat = dateString => {
			return /^\d{4}-\d{2}-\d{2}$/.test(dateString);
		};
		let date;
		if (isValidDateFormat(rawDate)) {
			date = new Date(rawDate).toISOString();
		} else {
			date = new Date().toISOString();
		}

		const timeDiff = Math.floor((new Date().getTime() - new Date(date).getTime()) / (1000 * 60 * 60 * 24));

		const tags = await page.$$eval('div.translated-text.MuiBox-root.mw-css-13kdmde span.MuiChip-label', elements => [
			...new Set(elements.map(tag => tag.innerText.toLowerCase().trim())),
		]);

		const countCollect = await page.$eval(
			'div.container_ref div.mw-css-19dm8ws > span.count',
			el => parseInt(el.innerText.trim()) || 0
		);

		const countLike = await page.$eval(
			'div.mw-css-cqys8r div.mw-css-19dm8ws > span.count',
			el => parseInt(el.innerText.trim()) || 0
		);

		const countViews = 170 * countLike + countCollect * 20;

		const popularityScore =20+ parseInt(calculatePopularity(countLike, countViews, tags.length, timeDiff)) || 0;

		const model = {
			origin_id: id,
			origin: origin,
			name: name || null,
			images: images.length > 0 ? images : null,
			category_name: category_name,
			category_id: category_id,
			description: descriptionHtml,
			public_url: page.url(),
			license: license,
			author: author,
			author_url: authorUrl,
			date: date,
			date_fetched: new Date().toISOString(),
			tags: tags,
			price: 0.0,
			count_like: countLike,
			count_views: countViews || 0,
			popularity_score: popularityScore,
		};

		await sendModelToDB(model);
		return true;
	} catch (error) {
		console.error(`Błąd podczas scrapowania modelu ${id}:`, error.message);
		await sendFailedIdtoBackend([id], origin);
		await delay(Math.floor(Math.random() * (7000 - 5000) + 5000));
		return false;
	} finally {
		await page.evaluate(() => window.scrollBy(0, window.innerHeight));
		await delay(Math.floor(Math.random() * (3000 - 2000) + 2000));
		await page.close();
		await delay(Math.floor(Math.random() * (1000 - 500) + 500));
	}
};

runApp();
