export const sendModelToDB = async model => {
	try {
		if (model.popularity_score <= 100) {
			console.log(`Punkty popularności poniżej 100`);
			return;
		}

		const response = await fetch('http://127.0.0.1:3000/models/save', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify( model ),
		});

		if (!response.ok) {
            
			throw new Error(`Błąd wysyłania danych: ${response.statusText}`);
		}

		console.log(`Model ${model.origin_id} został pomyślnie zapisany w bazie danych.`);
	} catch (error) {
		console.error(`Błąd podczas wysyłania danych: ${error.message}`);
	}
};
