import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import fs from 'fs/promises';
import path from 'path';

const modelsFilePath = path.resolve('./models.json');

puppeteer.use(StealthPlugin());
import { assingCategory } from '../../js/utils/assingCategory.js';
import { calculatePopularity } from '../../js/utils/calculatePopularity.js';
import { sendLastIdToBackend } from '../../js/utils/sendLastId.js';
import { sendFailedIdtoBackend } from '../../js/utils/sendFailedIdToBackend.js';
import { sendModelToDB } from '../../js/utils/sendModelToDB.js';
const fetchLastData = async () => {
	try {
		const response = await fetch('http://127.0.0.1:3000/lastid');
		return await response.json();
	} catch (error) {
		console.error('Błąd ładowania pliku JSON:', error);
		return [];
	}
};

const loadModels = async () => {
	try {
		const data = await fs.readFile(modelsFilePath, 'utf8');
		return JSON.parse(data);
	} catch (error) {
		console.error('Błąd odczytu models.json:', error);
		return [];
	}
};

const delayRun = (fn, delay, ...args) => {
	return new Promise(resolve => setTimeout(() => resolve(fn(...args)), delay));
};

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const origin = 'printables';

const runApp = async () => {
	const browser = await puppeteer.launch({
		headless: true,
		args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-blink-features=AutomationControlled'],
	});
	const models = await loadModels();

	const lastData = await fetchLastData();
	const tokenIndex = 0;
	let lastProcessedIndex = lastData[tokenIndex].lastID;
	let offset = models.length;
	const startTime = new Date().toISOString();
	let currentTime;
	let durationTime;
	let failedAttempts = 0;

	let i = lastProcessedIndex;
	let i2, i3;

	for (; i < offset; i += 3) {
		i2 = i + 1;
		i3 = i2 + 1;

		const id1 = models[i] || null;
		const id2 = models[i2] || null;
		const id3 = models[i3] || null;

		currentTime = new Date().toISOString();
		durationTime = parseFloat(
			((new Date(currentTime).getTime() - new Date(startTime).getTime()) / 1000 / 60).toFixed(2)
		);
		let processedCount = i - lastProcessedIndex + 1;
		let avgTimePerID = parseFloat(((durationTime / processedCount) * 60).toFixed(2));
		console.log(`--------------------------------`);
		console.log(
			`Current ID: ${parseInt(i)}/${
				offset
			}. ${processedCount} IDs in ${durationTime} min, AVG: ${avgTimePerID}s/ID`
		);

		sendLastIdToBackend(tokenIndex, i - 1);

		const results = await Promise.allSettled([
			delayRun(scrapeModel, 0, id1, browser),
			delayRun(scrapeModel, 3500, id2, browser),
			delayRun(scrapeModel, 5500, id3, browser),
		]);

		// Pobieramy wartości zwrócone przez scrapeModel()
		const failures = results.filter(res => res.status === 'fulfilled' && res.value === false);

		if (failures.length === results.length) {
			// Zwiększamy licznik tylko jeśli WSZYSTKIE zwróciły false
			failedAttempts++;
			console.warn(`⚠️ Wszystkie scrapowania nieudane: ${failedAttempts}/20`);
		} else {
			failedAttempts = 0; // Jeśli chociaż jedno się powiodło, resetujemy licznik błędów
		}

		if (failedAttempts >= 20) {
			console.error(`🚨 Zbyt wiele nieudanych prób. Zatrzymywanie scrapera.`);
			await browser.close();
			break;
		}
	}
	await browser.close();
};

const scrapeModel = async (id, browser) => {
	const page = await browser.newPage();

	const userAgents = [
		'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
		'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
		'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36',
		'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/117.0.0.0 Safari/537.36',
	];

	const randomUserAgent = userAgents[Math.floor(Math.random() * userAgents.length)];
	await page.setUserAgent(randomUserAgent);
	await page.evaluateOnNewDocument(() => {
		window.navigator.chrome = { runtime: {} };
		Object.defineProperty(navigator, 'webdriver', { get: () => false });
		Object.defineProperty(navigator, 'languages', { get: () => ['en-US', 'en'] });
		Object.defineProperty(navigator, 'plugins', { get: () => [1, 2, 3, 4, 5] });
	});

	try {
		await page.goto(`https://www.printables.com/model/${id}`, { waitUntil: 'networkidle2', timeout: 60000 });
		await page.evaluate(() => window.scrollBy(0, window.innerHeight));
		await delay(Math.floor(Math.random() * 1000 + 1000));
		await page.mouse.wheel({ deltaY: Math.random() * 300 });
		await delay(1550);
		await page.mouse.wheel({ deltaY: Math.random() * 300 });
		await delay(1500);
		await page.mouse.wheel({ deltaY: Math.random() * 300 });
		// const isDeleted = await page.evaluate(() => {
		// 	const h1Element = document.querySelector('h1.svelte-lzl6k');
		// 	const smallElement = h1Element ? h1Element.querySelector('small.svelte-lzl6k') : null;

		// 	if (h1Element && smallElement) {
		// 		const fullText = h1Element.innerText.trim();
		// 		return fullText.endsWith('MK404');
		// 	}
		// 	return true;
		// });

		// if (isDeleted) {
		// 	console.warn(`Model ${id} doesn't exist.`);
		// 	return
		// }

		let name;
		try {
			name = await page.$eval('h1.svelte-6cpohy', el => el.innerText.trim());
		} catch (error) {
			console.warn(`Model ${id} is missing a name - skipping.`);
			return false;
		}

		const images = await page.evaluate(() => {
			return Array.from(document.querySelectorAll('ul#splide02-list li.splide__slide'))
				.map(el => {
					const style = el.getAttribute('style');
					const match = style ? style.match(/url\(["']?(.*?)["']?\)/) : null;
					return match ? match[1] : null;
				})
				.filter(src => src !== null);
		});
		
		await delay(Math.random() * 1500 + 800);
		

		const categoryOrg = await page.evaluate(() => {
			const categoryElements = document.querySelectorAll('div.breadcrumbs.svelte-edq10p a');
			return categoryElements.length > 1 ? categoryElements[1].innerText.trim() : 'other';
		});
		const { name: category_name, id: category_id } = assingCategory(categoryOrg);
		await page.mouse.move(50 + Math.random() * 300, 50 + Math.random() * 300);

		const descriptionHtml = await page.evaluate(() => {
			const descriptionContainer = document.querySelector('div.user-inserted.svelte-1jcx1sg');
			if (!descriptionContainer) return null;

			descriptionContainer.querySelectorAll('figure').forEach(el => el.remove());

			let cleanedHTML = descriptionContainer.innerHTML.replace(/\n\s*/g, '').trim();

			return cleanedHTML.length > 0 ? cleanedHTML : null;
		});
	
		const license = await page.evaluate(() => {
			const licenseContainer = document.querySelector('p.svelte-aasxxg');

			if (!licenseContainer) return 'Standard Digital File License';

			const h6Element = licenseContainer.querySelector('h6');
			const bElement = licenseContainer.querySelector('b');

			return h6Element
				? h6Element.innerText.trim()
				: bElement
				? bElement.innerText.trim()
				: 'Standard Digital File License';
		});
		await page.evaluate(() => window.scrollBy(0, window.innerHeight * Math.random()));

		const author = await page.evaluate(() => {
			const authorElement = document.querySelector('div.name.svelte-2m0gpi span.multiline.svelte-v85o6v');
			return authorElement ? authorElement.innerText.trim() : 'Anonymous';
		});

		const authorUrl = await page.evaluate(() => {
			const authorElement = document.querySelector('div.user-info.svelte-jqt6s6 a');
			return authorElement ? `https://www.printables.com${authorElement.getAttribute('href')}` : null;
		});

		const date = await page.evaluate(() => {
			const dateElement = document.querySelector('div.published-date.stats-item.svelte-eynogg span');
			if (!dateElement) return new Date().toISOString();
			const rawDate = dateElement.innerText.replace('updated ', '').trim();
			const parsedDate = new Date(rawDate);
			return isNaN(parsedDate) ? new Date().toISOString() : parsedDate.toISOString();
		});
		
		const timeDiff = Math.floor((new Date().getTime() - new Date(date).getTime()) / (1000 * 60 * 60 * 24));

		const tags = await page.evaluate(async () => {
			const button = document.querySelector('button.btn.btn-link.more.text-nowrap.svelte-1tyjxfx');

			if (button) {
				button.click();
				await new Promise(resolve => setTimeout(resolve, 1000));
			}

			const rawTags = Array.from(document.querySelectorAll('div.tags-wrapper a.badge')).map(tag =>
				tag.innerText.trim().toLowerCase()
			);

			const uniqueTags = [...new Set(rawTags)];

			return uniqueTags;
		});

		const price = await page.evaluate(() => {
			const priceElement = document.querySelector('div.hint.btn-bold.svelte-25clhp');

			return priceElement ? parseFloat(priceElement.innerText.replace('$', '').trim()) * 100 || 0.0 : 0.0;
		});

		const countCollection = await page.evaluate(() => {
			const collectionElement = document.querySelector('a.nav-link[data-testid="model-tab-collections"] small');
			return collectionElement ? parseInt(collectionElement.innerText.trim()) || 0 : 0;
		});

		const countLike = await page.evaluate(() => {
			const likeElement = document.querySelector(
				'div.stats-item.svelte-eynogg.cursor-pointer[data-testid="like-count"]'
			);
			return likeElement ? parseInt(likeElement.innerText.replace(/\D/g, '').trim()) || 0 : 0;
		});
		const countLikes = countLike + countCollection;
		const countViews = await page.evaluate(() => {
			const viewsElement = document.querySelector('div.stats-item.svelte-eynogg[data-testid="views-count"]');

			if (!viewsElement) return 0;

			let viewsText = viewsElement.innerText.replace(/\s/g, '').trim();
			if (viewsText.toLowerCase().endsWith('k')) {
				viewsText = parseFloat(viewsText.replace('k', '')) * 1000;
			}

			return parseInt(viewsText) || 0;
		});

		const popularityScore = 30 + parseInt(calculatePopularity(countLike, countViews, tags.length, timeDiff)) || 0;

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
			price: price,
			count_like: countLikes,
			count_views: countViews,
			popularity_score: popularityScore * 1.25,
		};

		await delay(Math.floor(Math.random() * 2000 + 1500));
		await sendModelToDB(model);
		return true;
	} catch (error) {
		console.error(`Błąd podczas scrapowania modelu ${id}:`, error.message);
		await sendFailedIdtoBackend([id], origin);
		await delay(Math.floor(Math.random() * 7000 + 5000));
		return false;
	} finally {
		await delay(Math.floor(Math.random() * 2500 + 1200));
		await page.evaluate(() => window.scrollBy(0, window.innerHeight));
		await delay(Math.floor(Math.random() * 2500 + 1200));
		await page.close();
		await delay(Math.floor(Math.random() * 3000 + 1200));
	}
};

runApp();
