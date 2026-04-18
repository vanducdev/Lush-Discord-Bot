const { Queue, Worker } = require('bullmq');
const { default: PQueue } = require('p-queue');
const config = require('../../config/config');
const logger = require('../../utils/logger');
const { downloadVideo } = require('./downloader');

let downloadQueue;
let worker;
let memoryQueue;
let isRedisMode = false;

const connection = {
    host: config.redis.host,
    port: config.redis.port,
    password: config.redis.password,
    maxRetriesPerRequest: null,
};

async function initQueue() {
    try {
        logger.info('Initializing Download Queue...');
        downloadQueue = new Queue('downloadQueue', { connection });
        
        // Timeout check to prevent hanging on faulty Redis
        const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Redis connection timeout')), 3000)
        );

        await Promise.race([downloadQueue.getJobCounts(), timeoutPromise]); 
        
        isRedisMode = true;
        logger.info('BullMQ (Redis) initialized successfully.');

        worker = new Worker('downloadQueue', async (job) => {
            const { url, guildId, channelId, userId } = job.data;
            const filePath = await downloadVideo(url);
            return { filePath, guildId, channelId, userId, success: true };
        }, { connection });

    } catch (error) {
        logger.warn('Redis Queue failed to init (version or connection). Falling back to Memory Queue.');
        isRedisMode = false;
        memoryQueue = new PQueue({ concurrency: 2 });
    }
}

async function addJob(data) {
    if (isRedisMode) {
        return downloadQueue.add('download', data);
    } else {
        memoryQueue.add(async () => {
            try {
                const result = await downloadVideo(data.url);
                process.emit('downloadCompleted', { ...data, filePath: result, success: true });
            } catch (error) {
                logger.error('Memory Queue Download Error:', error);
                process.emit('downloadFailed', { ...data, error: error.message });
            }
        });
        return { id: 'memory-' + Date.now() };
    }
}

module.exports = { initQueue, addJob, isRedisMode };
