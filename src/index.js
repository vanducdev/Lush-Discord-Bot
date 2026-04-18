const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const config = require('./config/config');
const db = require('./database/connection');
const logger = require('./utils/logger');
const path = require('path');
const fs = require('fs');

class TrietBot extends Client {
    constructor() {
        super({
            intents: [
                GatewayIntentBits.Guilds,
                GatewayIntentBits.GuildMembers,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.MessageContent,
                GatewayIntentBits.GuildMessageReactions,
                GatewayIntentBits.DirectMessages,
                GatewayIntentBits.GuildVoiceStates,
                GatewayIntentBits.GuildPresences,
            ],
            partials: [Partials.Channel, Partials.Message, Partials.Reaction],
        });

        this.commands = new Collection();
        this.slashCommands = new Collection();
        this.cooldowns = new Collection();
        this.config = config;
        this.logger = logger;
    }

    async init() {
        await db.connect();
        const { initQueue } = require('./modules/downloader/queue');
        await initQueue();
        this.loadHandlers();
        await this.login(config.bot.token);
    }

    loadHandlers() {
        const handlerPath = path.join(__dirname, 'handlers');
        fs.readdirSync(handlerPath).forEach((file) => {
            if (file.endsWith('.js')) {
                require(`./handlers/${file}`)(this);
            }
        });
    }
}

const bot = new TrietBot();
bot.init();

module.exports = bot;
