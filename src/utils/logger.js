const winston = require('winston');
const chalk = require('chalk');
const moment = require('moment');

const logger = winston.createLogger({
    level: 'info',
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.printf(({ timestamp, level, message }) => {
            let colorizedLevel;
            switch (level) {
                case 'info':
                    colorizedLevel = chalk.cyan(level.toUpperCase());
                    break;
                case 'error':
                    colorizedLevel = chalk.red(level.toUpperCase());
                    break;
                case 'warn':
                    colorizedLevel = chalk.yellow(level.toUpperCase());
                    break;
                default:
                    colorizedLevel = level.toUpperCase();
            }
            return `[${chalk.gray(moment(timestamp).format('YYYY-MM-DD HH:mm:ss'))}] [${colorizedLevel}]: ${message}`;
        })
    ),
    transports: [
        new winston.transports.Console(),
        new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
        new winston.transports.File({ filename: 'logs/combined.log' }),
    ],
});

module.exports = logger;
