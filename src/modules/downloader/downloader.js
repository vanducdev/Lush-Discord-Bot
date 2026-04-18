const youtubeDl = require('yt-dlp-exec');
const path = require('path');
const fs = require('fs');
const logger = require('../../utils/logger');

const DOWNLOAD_DIR = path.join(__dirname, '../../../downloads');
if (!fs.existsSync(DOWNLOAD_DIR)) fs.mkdirSync(DOWNLOAD_DIR, { recursive: true });

async function downloadVideo(url) {
    const timestamp = Date.now();
    const fileName = `video_${timestamp}.mp4`;
    const outputPath = path.join(DOWNLOAD_DIR, fileName);

    try {
        await youtubeDl(url, {
            output: outputPath,
            format: 'best[ext=mp4]/best',
            noCheckCertificates: true,
            noWarnings: true,
            addHeader: [
                'referer:https://www.google.com/',
                'user-agent:Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            ],
        });

        if (fs.existsSync(outputPath)) {
            return outputPath;
        } else {
            throw new Error('File was not downloaded successfully.');
        }
    } catch (error) {
        logger.error('yt-dlp error:', error);
        throw error;
    }
}

module.exports = { downloadVideo };
