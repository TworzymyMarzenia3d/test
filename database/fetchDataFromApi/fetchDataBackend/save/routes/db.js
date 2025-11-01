import mysql from 'mysql2/promise';

// Konfiguracja połączenia z bazą danych
const pool = mysql.createPool({
	// host: 'srv1628.hstgr.io',
	// user: 'u241037880_czokoszymek',
	// password: 'hoMDHjwbmf2L@pQw',
	// database: 'u241037880_3d_db',
	// waitForConnections: true,
	// connectionLimit: 10, // Maksymalna liczba jednoczesnych połączeń
	// queueLimit: 0, // Kolejka żądań (0 oznacza brak limitu)
	// enableKeepAlive: true, // Utrzymywanie połączenia
	// keepAliveInitialDelay: 10000, // Czas w ms przed wysłaniem pierwszego keep-alive
    host: 'localhost',
    user: 'root', 
    password: '',
    database: 'my_local_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000
});
let openConnections = 0;
let connectionTimestamps = []; // Przechowywanie znaczników czasowych nowych połączeń

// Monitorowanie zdarzeń puli połączeń
pool.on('acquire', () => {
    openConnections++;
});

pool.on('release', () => {
    openConnections--;
});

pool.on('connection', () => {
    const now = Date.now();
    connectionTimestamps.push(now);

    // Czyszczenie starych połączeń starszych niż 60 minut
    connectionTimestamps = connectionTimestamps.filter(timestamp => now - timestamp <= 60 * 60 * 1000);
});


pool.on('error', err => {
    console.error('Błąd w połączeniu z bazą danych:', err);
});

// Funkcja monitorowania puli połączeń
const monitorPool = () => {
    console.log(`Stan puli:
        - Aktualne połączenia: ${openConnections}
        - Nowe połączenia w ciągu ostatnich 60 minut: ${connectionTimestamps.length}
    `);
};

// Sprawdzenie liczby połączeń co 30 sekund
setInterval(monitorPool, 30000);

export default pool;
