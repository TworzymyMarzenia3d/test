import puppeteer from 'puppeteer';
import fs from 'fs';

async function scrapeModelIds(url) {
    const browser = await puppeteer.launch({ headless: false }); // false, aby widzieć okno
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });

    await page.goto(url, { waitUntil: 'networkidle2' });

    
    let existingModels = new Set();
    if (fs.existsSync('models.json')) {
        const fileData = fs.readFileSync('models.json', 'utf-8');
        try {
            existingModels = new Set(JSON.parse(fileData));
            console.log(`Załadowano ${existingModels.size} istniejących modeli.`);
        } catch (error) {
            console.error('Błąd odczytu models.json:', error);
        }
    }

    let previousHeight = 0;
    let modelIds = new Set(existingModels);
    let retryCount = 0;

    console.log('Rozpoczęto scrapowanie modeli...');

    while (retryCount < 5) { 
        // Pobieramy ID modeli
        const newModelIds = await page.evaluate(() => {
            return Array.from(document.querySelectorAll('article.card h5 a'))
                .map(link => {
                    const href = link.getAttribute('href');
                    const match = href ? href.match(/\/model\/(\d+)-/) : null;
                    return match ? match[1] : null;
                })
                .filter(id => id !== null);
        });

        if (newModelIds.length === 0) {
            console.log('Brak nowych modeli na tej stronie! Może selektor jest zły?');
        }

        let addedCount = 0;
        newModelIds.forEach(id => {
            if (!modelIds.has(id)) {
                console.log(`Pobrano nowy model: ${id}`);
                addedCount++;
                modelIds.add(id);
            }
        });

        // Jeśli dodano modele, zapisujemy od razu do JSON
        if (addedCount > 0) {
            console.log(`Dodano ${addedCount} nowych modeli. Łącznie: ${modelIds.size}`);
            const modelArray = Array.from(modelIds);
            fs.writeFileSync('models.json', JSON.stringify(modelArray, null, 2));
            console.log(`Zapisano ${modelArray.length} modeli do models.json.`);
        }

        // Przewinięcie na dół strony
        await page.evaluate(() => window.scrollBy(0, document.body.scrollHeight));

        // Czekamy na załadowanie nowych modeli
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Sprawdzamy, czy dodano nowe modele
        const newHeight = await page.evaluate(() => document.body.scrollHeight);
        if (newHeight === previousHeight) {
            retryCount++;
            console.log(`🚫 Brak nowych modeli po przewinięciu. Próba ${retryCount}/5`);
        } else {
            retryCount = 0;
        }
        previousHeight = newHeight;
    }

    console.log(`✅ Scrapowanie zakończone. Zapisano ${modelIds.size} modeli.`);
    await browser.close();
    return Array.from(modelIds);
}

// Wprowadź adres URL strony z modelami
const url = 'https://www.printables.com/model?ordering=downloads&period=all-time';
scrapeModelIds(url);