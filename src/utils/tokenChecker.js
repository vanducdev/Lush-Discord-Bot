const axios = require('axios');

/**
 * Validates Discord tokens and returns their status.
 * @param {string[]} tokens - Array of tokens to check
 * @returns {Promise<Object[]>} - Array of results with status (live/die) and more info
 */
async function checkTokens(tokens) {
    const results = [];
    
    // Process tokens concurrently with a small concurrency limit to avoid rate limits
    const checkBatch = async (batch) => {
        const batchPromises = batch.map(async (token) => {
            try {
                // Remove whitespace and potentially format like email:pass:token
                const cleanToken = token.includes(':') ? token.split(':').pop().trim() : token.trim();
                
                const response = await axios.get('https://discord.com/api/v10/users/@me', {
                    headers: { 'Authorization': cleanToken },
                    timeout: 5000
                });

                if (response.status === 200) {
                    const data = response.data;
                    return {
                        original: token.trim(),
                        token: cleanToken,
                        status: 'live',
                        verified: data.verified,
                        hasPhone: !!data.phone,
                        username: `${data.username}#${data.discriminator !== '0' ? data.discriminator : ''}`,
                        id: data.id
                    };
                }
            } catch (error) {
                return {
                    original: token.trim(),
                    status: 'die',
                    reason: error.response?.status === 401 ? 'Invalid Token' : 'API Error'
                };
            }
        });
        return Promise.all(batchPromises);
    };

    // Split into small batches
    const batchSize = 5;
    for (let i = 0; i < tokens.length; i += batchSize) {
        const batch = tokens.slice(i, i + batchSize);
        const batchResults = await checkBatch(batch);
        results.push(...batchResults);
    }

    return results;
}

module.exports = { checkTokens };
