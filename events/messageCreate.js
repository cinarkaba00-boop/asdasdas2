'use strict';
const cfg = require('../config');

module.exports = (client, komutlar) => async (message) => {
  try {
    if (message.author.bot || !message.guild) return;
    if (!message.content.startsWith(cfg.prefix)) return;
    const arg = message.content.slice(cfg.prefix.length).trim().split(/\s+/);
    const komut = komutlar.get(arg.shift()?.toLowerCase());
    if (!komut) return;
    await komut.run(message, arg);
  } catch (hata) {
    console.error('[messageCreate]', hata);
    message.reply('Komut çalıştırılamadı.').catch(() => {});
  }
};