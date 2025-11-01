const express = require('express');
const axios = require('axios');

const app = express();
const PORT = 5000;

app.use((req, res, next) => {
	res.header('Access-Control-Allow-Origin', '*');
	res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE');
	res.header('Access-Control-Allow-Headers', 'Content-Type,Authorization');
	next();
});

app.use(express.json());

app.get('/proxy', async (req, res) => {
	const { url } = req.query;
	if (!url) {
		return res.status(400).json({ error: 'Brak parametru URL' });
	}

	try {
		const response = await axios.get(url);
		res.json(response.data);
	} catch (error) {
		console.error('Proxy GET Error:', error.response?.data);
		res.status(error.response?.status || 500).json({
			message: error.message,
			data: error.response?.data,
		});
	}
});

app.post('/proxy', async (req, res) => {
	const { url } = req.query;
	const requestBody = req.body;

	if (!url) {
		return res.status(400).json({ error: 'Brak parametru URL' });
	}

	try {
		const config = {
			headers: {
				'Content-Type': 'application/json',

				Authorization: req.headers['authorization'] || '',
			},
		};

		const response = await axios.post(url, requestBody, config);
		res.json(response.data);
	} catch (error) {
		console.error('Proxy POST Error Data:', error.response?.data);
		console.error('Proxy POST Error Status:', error.response?.status);
		console.error('Proxy POST Error Message:', error.message);

		res.status(error.response?.status || 500).json({
			message: error.message,
			data: error.response?.data,
		});
	}
});

app.listen(PORT, () => {
	console.log(`Proxy listening on port ${PORT}`);
});
