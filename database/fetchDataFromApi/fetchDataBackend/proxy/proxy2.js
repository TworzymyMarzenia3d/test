const express = require('express');
const axios = require('axios');

const app = express();
const PROXY_PORT = 4000;

app.use((req, res, next) => {
	res.header('Access-Control-Allow-Origin', '*');
	res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE');
	res.header('Access-Control-Allow-Headers', 'Content-Type,Authorization');
	next();
});

app.get('/proxy', async (req, res) => {
	const { url } = req.query;

	if (!url) {
		return res.status(400).json({ error: 'Brak parametru URL' });
	}

	try {
		const response = await axios.get(url);
		res.json(response.data);
	} catch (error) {
		res.status(error.response?.status || 500).json({
			message: error.message,
		});
	}
});

app.listen(PROXY_PORT, () => {
	console.log(`Serwer proxy uruchomiony na porcie ${PROXY_PORT}`);
	console.log(`Użyj np.: http://localhost:${PROXY_PORT}/proxy?url=https://api.thingiverse.com/things/329`);
});
