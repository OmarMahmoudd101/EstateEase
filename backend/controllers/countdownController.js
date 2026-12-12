// Avengers: Doomsday opens in Egypt on 16 December 2026 (VOX Cinemas Egypt), midnight Cairo time
const RELEASE_DATE = new Date('2026-12-16T00:00:00+02:00');

// Works out the time left until the release on the server, using the server's clock
const getCountdown = (req, res) => {
    const msLeft = RELEASE_DATE - Date.now();

    if (msLeft <= 0) {
        return res.status(200).json({ released: true, days: 0, hours: 0, minutes: 0, seconds: 0 });
    }

    const totalSeconds = Math.floor(msLeft / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return res.status(200).json({ released: false, days, hours, minutes, seconds });
};

module.exports = {
    getCountdown
};