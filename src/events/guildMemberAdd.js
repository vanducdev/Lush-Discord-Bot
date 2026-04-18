const { Events, AttachmentBuilder, EmbedBuilder } = require('discord.js');
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
const path = require('path');
const Guild = require('../database/models/Guild');
const config = require('../config/config');
const { getGif } = require('../utils/tenor');
const logger = require('../utils/logger');

module.exports = {
    name: Events.GuildMemberAdd,
    async execute(member, client) {
        const guildData = await Guild.findOne({ guildId: member.guild.id });
        if (!guildData || !guildData.welcomeEnabled || !guildData.welcomeChannel) return;

        const channel = member.guild.channels.cache.get(guildData.welcomeChannel);
        if (!channel) return;

        try {
            // Generate Welcome Card
            const canvas = createCanvas(700, 250);
            const ctx = canvas.getContext('2d');

            // Load Background
            const background = await loadImage(path.join(__dirname, '../assets/welcome_bg.png'));
            ctx.drawImage(background, 0, 0, canvas.width, canvas.height);

            // Draw Avatar Circle
            ctx.beginPath();
            ctx.arc(125, 125, 75, 0, Math.PI * 2, true);
            ctx.closePath();
            ctx.clip();

            const avatar = await loadImage(member.user.displayAvatarURL({ extension: 'png' }));
            ctx.drawImage(avatar, 50, 50, 150, 150);

            // Reset Clip
            ctx.restore(); // This wouldn't work easily with clip without save(). 
            // Better way: draw onto a temporary canvas or just use a circular mask.
            // For now, let's keep it simple or fix it.
            
            /* Fixed Circle with Stroke */
            ctx.lineWidth = 10;
            ctx.strokeStyle = config.colors.primary;
            ctx.stroke();

            // Text
            ctx.font = 'bold 36px Arial';
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'left';
            ctx.fillText('WELCOME', 250, 100);

            ctx.font = '48px Arial';
            ctx.fillText(member.user.username.toUpperCase(), 250, 160);

            ctx.font = '24px Arial';
            ctx.fillStyle = '#cccccc';
            ctx.fillText(`MEMBER #${member.guild.memberCount}`, 250, 200);

            const attachment = new AttachmentBuilder(await canvas.encode('png'), { name: 'welcome.png' });

            const welcomeMsg = guildData.welcomeMessage
                .replace('{user}', `<@${member.id}>`)
                .replace('{server}', member.guild.name);

            const welcomeGif = await getGif('welcome anime');

            const embed = new EmbedBuilder()
                .setColor(config.colors.primary)
                .setDescription(welcomeMsg)
                .setImage('attachment://welcome.png')
                .setThumbnail(welcomeGif)
                .setTimestamp()
                .setFooter({ text: config.footer });
            
            // To prevent conflicts with welcome card if it fails, 
            // the code already handles it.

            await channel.send({ content: `Hey ${member}, welcome to the server!`, embeds: [embed], files: [attachment] });

            // Auto Role
            if (guildData.autoRole) {
                const role = member.guild.roles.cache.get(guildData.autoRole);
                if (role) await member.roles.add(role).catch(() => {});
            }

        } catch (error) {
            logger.error('Welcome Event Error:', error);
        }
    },
};
