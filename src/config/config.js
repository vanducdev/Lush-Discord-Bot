require('dotenv').config();

module.exports = {
    bot: {
        token: process.env.DISCORD_TOKEN,
        prefix: process.env.PREFIX || '.',
        clientId: process.env.DISCORD_CLIENT_ID,
        guildId: process.env.DISCORD_GUILD_ID,
        ownerIds: process.env.OWNER_IDS?.split(',') || [],
        supportServer: process.env.SUPPORT_SERVER,
    },
    database: {
        mongoUri: process.env.MONGO_URI,
    },
    redis: {
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: process.env.REDIS_PORT || 6379,
        password: process.env.REDIS_PASSWORD,
    },
    apis: {
        openai: process.env.OPENAI_API_KEY,
        tenor: process.env.TENOR_API_KEY,
    },
    colors: {
        primary: '#5865F2', // Blurple
        success: '#57F287', // Green
        danger: '#ED4245',  // Red
        warning: '#FEE75C', // Yellow
        info: '#3498DB',    // Blue
    },
    shop: {
        bankName: 'MBBank',
        accountNo: '0359261551',
        accountName: 'NGUYEN VAN DUC',
        qrTemplate: 'compact',
        qrStaticPath: 'src/assets/qr-bank.jpg',
        categories: [
            'Tools - Phần Mềm',
            'Tài Khoản Premium',
            'Tokens - Acc Free Fire',
            'Auto Dame - Unlock - Facebook',
            'Hack Free Fire'
        ],
        adminChannelId: '', // User should update this
        currencyName: 'LushCoins',
    },
    footer: 'Powered by Lush Bot • Professional Discord Solutions',
};
