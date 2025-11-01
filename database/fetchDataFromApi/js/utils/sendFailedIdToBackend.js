export const sendFailedIdtoBackend = async (failedId, origin) => {
    try {
        const response = await fetch('http://127.0.0.1:3000/failedIds/save', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ failedId, origin }),
        });

        if (!response.ok) {
            throw new Error(`Błąd wysyłania danych: ${response.statusText}`);
        }

        console.log(`Failed ID: ${failedId} z origin: ${origin} zostały pomyślnie zapisane na backendzie.`);
    } catch (error) {
        console.error(`Błąd podczas wysyłania failedId: ${error.message}`);
    }
};