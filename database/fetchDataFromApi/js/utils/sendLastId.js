export const sendLastIdToBackend = async (tokenIndex, lastId) => {
	const url = 'http://127.0.0.1:3000/last/save'; // endpoint na backendzie
	const data = {
		token: tokenIndex+1,
		lastID: lastId
	};

	try {
		const response = await fetch(url, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(data)
		});
		if (!response.ok) {
			throw new Error('Failed to send last ID to backend');
		}
	} catch (error) {
		console.error(`Error sending last ID to backend: ${error.message}`);
	}
};