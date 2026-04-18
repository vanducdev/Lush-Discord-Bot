const mongoose = require('mongoose');
const Redis = require('ioredis');
const config = require('../config/config');
const logger = require('../utils/logger');

class Database {
    constructor() {
        this.mongoose = mongoose;
        this.redis = null;
    }

    async connect() {
        try {
            // MongoDB Connection
            await this.mongoose.connect(config.database.mongoUri);
            logger.info('Connected to MongoDB successfully.');

            // Redis Connection
            this.redis = new Redis({
                host: config.redis.host,
                port: config.redis.port,
                password: config.redis.password,
                retryStrategy: (times) => {
                    const delay = Math.min(times * 50, 2000);
                    return delay;
                },
            });

            this.redis.on('connect', () => logger.info('Connected to Redis successfully.'));
            this.redis.on('error', (err) => logger.error('Redis error:', err));

        } catch (error) {
            logger.error('Database connection error:', error);
            process.exit(1);
        }
    }
}

module.exports = new Database();
