const axios = require('axios');
const config = require('../config/config');

async function getGif(searchTerm) {
    if (!config.apis.tenor) return null;

    try {
        const url = `https://tenor.googleapis.com/v2/search?q=${encodeURIComponent(searchTerm)}&key=${config.apis.tenor}&client_key=trietbot&limit=10`;
        const response = await axios.get(url);
        const results = response.data.results;

        if (results && results.length > 0) {
            return results[Math.floor(Math.random() * results.length)].media_formats.gif.url;
        }
    } catch (error) {
        console.error('Tenor API Error:', error);
    }
    return null;
}

module.exports = { getGif };
