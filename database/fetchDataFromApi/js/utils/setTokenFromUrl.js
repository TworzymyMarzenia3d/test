export const setTokenFromUrl = (selectId) => {
    // Funkcja do pobrania parametrów z URL
    const getUrlParameter = (name) => {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(name);
    };

    // Pobranie tokenu i ustawienie w select
    const selectedToken = getUrlParameter('token');
    if (selectedToken !== null) {
        const selectElement = document.getElementById(selectId);
        if (selectElement) {
            selectElement.value = selectedToken;
        }
    }
};