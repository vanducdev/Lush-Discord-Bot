const { AttachmentBuilder } = require('discord.js');
const fs = require('fs');
const { worker } = require('../modules/downloader/queue');
const logger = require('../utils/logger');

module.exports = (client) => {
    // Redis Handler
    worker?.on('completed', async (job, result) => {
        await handleCompletion(client, result);
    });

    // Memory Handler
    process.on('downloadCompleted', async (result) => {
        await handleCompletion(client, result);
    });

    worker?.on('failed', (job, err) => {
        logger.error(`Job ${job.id} failed:`, err);
    });

    process.on('downloadFailed', (result) => {
        logger.error(`Memory job failed:`, result.error);
    });
};

async function handleCompletion(client, result) {
    if (!result.success) return;

    const { filePath, channelId, userId } = result;
    const channel = await client.channels.fetch(channelId);
    
    if (channel) {
        try {
            const attachment = new AttachmentBuilder(filePath);
            await channel.send({ 
                content: `✅ Download complete <@${userId}>!`, 
                files: [attachment] 
            });

            // Clean up file
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        } catch (error) {
            logger.error('Error sending downloaded file:', error);
            channel.send(`❌ Failed to send file: ${error.message}`).catch(() => {});
        }
    }
}
