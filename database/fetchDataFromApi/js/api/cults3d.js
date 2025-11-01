import { calculatePopularity } from '../utils/calculatePopularity.js';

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
export const cults3d = () => {
	const API_KEY = 'E2EVF4iwIRmgewxv1cvQqrdIj';
	const userName = 'radeb';
	const startBtn = document.querySelector('.button-start');
	const stopBtn = document.querySelector('.button-stop');
	const fetchSelect = document.querySelector('#token-select');

	const startValue = document.querySelector('.start-value');
	const stopValue = document.querySelector('.stop-value');
	const leftValue = document.querySelector('.left-value');

	// https://cors-anywhere.herokuapp.com/corsdemo
	let isRunning = false;
	const categories = ['art', 'fashion', 'jewelry', 'home', 'architecture', 'gadget', 'game', 'tool', 'various'];
	const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

	const handleFetchModel = async () => {
		const lastData = await fetchLastData();
		const selectedTokenIndex = parseInt(fetchSelect.value);
		let cat=lastData[selectedTokenIndex].cat;
		let startOffset = lastData[selectedTokenIndex].lastID;
		let limit = 100;
		let maxOffset = 30000;

		stopValue.textContent = `${maxOffset}`;

		isRunning = true;
		for (let i = startOffset; i <= maxOffset; i += limit) {
			let offset = i;
			if (!isRunning) {
				console.log(`Aplikacja została zatrzymana, ostatni ofset to: ${offset}`);
				break;
			}
			startValue.textContent = `${i}`;
			leftValue.textContent = `${maxOffset - i}`;
			await fetchModel(limit, offset, categories[cat]);
			sendLastIdToBackend(selectedTokenIndex, i);
			await delay(200);
		}
		isRunning = false;
	};

	const fetchModel = async (limit, offset, category) => {
		const proxyUrl = 'http://localhost:5000/proxy?url=';
		const url = `${proxyUrl}https://cults3d.com/graphql`;
		const query = `
 query {
  creationsBatch(limit: ${limit}, offset: ${offset}, sort:BY_DOWNLOADS,direction: DESC) {
    total
    results {
      identifier
      name(locale: EN)
      illustrations {
        imageUrl
        position
      }
	  category {
	  id
        name
		
      }
	
	  description(locale: EN)
	  url(locale: EN)
	  license {
        name
        url
      }
     creator {
        nick
        url
      }
	  publishedAt
	  tags
	  downloadsCount
	  likesCount
	  viewsCount
	  price(currency: USD) {
        cents
      }
    }
  }
}
    `;
		const headers = {
			Authorization: `Basic ${btoa(`${userName}:${API_KEY}`)}`,
			'Content-Type': 'application/json',
		};

		const options = {
			method: 'POST',
			headers: headers,
			body: JSON.stringify({ query }),
		};

		try {
			const response = await fetch(url, options);

			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}
			const data = await response.json();
			const fetchResults = data.data.creationsBatch.results;
			

			const models = fetchResults.map(data => {
				const originCategory = data.category.name;
				const { name: category_name, id: category_id } = assingCategory(originCategory);
				const tags = [...new Set(data.tags.map(tag => tag.toLowerCase().trim() || null))];
				const timeDiff = Math.floor(
					(new Date().getTime() - new Date(data.published_at).getTime()) / (1000 * 60 * 60 * 24)
				);
				const countLikes = data.likesCount || null;
				const countViews = parseInt(data.viewsCount) || null;
				const popularityScore = calculatePopularity(countLikes, countViews, tags.length, timeDiff);
				const license = data.license.name;

				return {
					origin_id: data.identifier,
					origin: 'cults3d',
					name: data.name,
					images: data.illustrations || null,

					category_name: category_name,
					category_id: category_id,

					description: data.description || '',
					public_url: data.url,
					license: license || null,
					author: data.creator.nick,
					author_url: data.creator.url,
					date: data.publishedAt,
					date_fetched: new Date().toISOString(),
					tags: tags,

					price: data.price?.cents || null,
					count_like: countLikes,
					count_view: countViews,
					popularity_score: popularityScore,
				};
			});
			for (const model of models) {
				console.log(model);
				await sendModelToDB(model);
			  }
		} catch (error) {
			console.error('Wystąpił błąd:', error);
		}
	};

	startBtn.addEventListener('click', handleFetchModel);
	stopBtn.addEventListener('click', () => {
		isRunning = false;
	});
};
