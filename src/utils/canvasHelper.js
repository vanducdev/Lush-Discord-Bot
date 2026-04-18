const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
const path = require('path');

// Register fonts if any
// GlobalFonts.registerFromPath(path.join(__dirname, '../assets/fonts/Inter.ttf'), 'Inter');

async function generateRankCard(data) {
    const canvas = createCanvas(900, 250);
    const ctx = canvas.getContext('2d');

    // Background
    ctx.fillStyle = '#23272A';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add a slight gradient or pattern
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
    gradient.addColorStop(0, '#5865F2');
    gradient.addColorStop(1, '#23272A');
    ctx.fillStyle = gradient;
    ctx.globalAlpha = 0.2;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 1.0;

    // Avatar
    const avatar = await loadImage(data.avatar);
    ctx.save();
    ctx.beginPath();
    ctx.arc(125, 125, 80, 0, Math.PI * 2, true);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(avatar, 45, 45, 160, 160);
    ctx.restore();

    // Username
    ctx.font = 'bold 40px sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(data.username, 250, 80);

    // Level & Rank
    ctx.font = '30px sans-serif';
    ctx.fillStyle = '#AAAAAA';
    ctx.fillText(`Level ${data.level}`, 250, 130);
    ctx.fillText(`#${data.rank}`, 800, 80);

    // Progress Bar
    const progressWidth = 600;
    const progressHeight = 30;
    const progressX = 250;
    const progressY = 160;
    const percentage = data.xp / data.xpNeeded;

    // Bar Background
    ctx.fillStyle = '#484B4E';
    ctx.roundRect(progressX, progressY, progressWidth, progressHeight, 15);
    ctx.fill();

    // Bar Progress
    ctx.fillStyle = '#5865F2';
    ctx.roundRect(progressX, progressY, progressWidth * percentage, progressHeight, 15);
    ctx.fill();

    // XP Text
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(`${data.xp.toLocaleString()} / ${data.xpNeeded.toLocaleString()} XP`, progressX + progressWidth / 2, progressY + 22);

    return canvas.toBuffer('image/png');
}

module.exports = { generateRankCard };
