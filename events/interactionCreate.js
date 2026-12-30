'use strict';
const {
  ModalBuilder, TextInputBuilder, TextInputStyle,
  ActionRowBuilder, MessageFlags
} = require('discord.js');
const moduller = require('../lib/modules');
const { teslimEt, pretty } = require('../lib/format');
const cfg = require('../config');

const bekleme = new Map();

function modalKur(anahtar) {
  const mod = moduller[anahtar];
  const modal = new ModalBuilder().setCustomId(`modal:${anahtar}`).setTitle(mod.label.slice(0, 45));

  for (const girdi of mod.inputs.slice(0, 5)) {
    const t = new TextInputBuilder()
      .setCustomId(girdi.id)
      .setLabel(girdi.label.slice(0, 45))
      .setStyle(TextInputStyle.Short)
      .setRequired(girdi.required !== false);
    if (girdi.placeholder) t.setPlaceholder(girdi.placeholder.slice(0, 100));
    if (girdi.min) t.setMinLength(girdi.min);
    if (girdi.max) t.setMaxLength(girdi.max);
    modal.addComponents(new ActionRowBuilder().addComponents(t));
  }
  return modal;
}

module.exports = () => async (interaction) => {
  try {
    if (interaction.isButton() && interaction.customId.startsWith('kur:')) {
      const anahtar = interaction.customId.split(':')[1];
      if (!moduller[anahtar]) {
        return interaction.reply({ content: 'Bilinmeyen modül.', flags: MessageFlags.Ephemeral });
      }
      return interaction.showModal(modalKur(anahtar));
    }

    if (interaction.isModalSubmit() && interaction.customId.startsWith('modal:')) {
      const anahtar = interaction.customId.split(':')[1];
      const mod = moduller[anahtar];
      if (!mod) return;

      const simdi = Date.now();
      const son = bekleme.get(interaction.user.id) || 0;
      if (simdi - son < cfg.cooldownMs) {
        const kalan = Math.ceil((cfg.cooldownMs - (simdi - son)) / 1000);
        return interaction.reply({ content: `⏳ ${kalan} sn bekle.`, flags: MessageFlags.Ephemeral });
      }
      bekleme.set(interaction.user.id, simdi);

      await interaction.deferReply({ flags: MessageFlags.Ephemeral });

      const degerler = {};
      for (const girdi of mod.inputs) {
        try { degerler[girdi.id] = interaction.fields.getTextInputValue(girdi.id).trim(); }
        catch { degerler[girdi.id] = ''; }
      }

      let veri;
      try {
        veri = await mod.run(degerler);
      } catch (hata) {
        return interaction.editReply({ content: `❌ **${mod.label}**: ${hata.message}` });
      }

      const govde = pretty(veri);
      const dmGitti = await teslimEt(interaction.user, mod.label, govde);

      if (dmGitti) {
        return interaction.editReply({ content: `✅ **${mod.label}** sonucu DM'ine gönderildi.` });
      }
      return interaction.editReply({
        content: `⚠️ DM kapalı, sonuç burada:\n\`\`\`\n${govde.slice(0, 1800)}\n\`\`\``
      });
    }
  } catch (hata) {
    console.error('[interactionCreate]', hata);
    const yanit = { content: 'Bir hata oluştu.', flags: MessageFlags.Ephemeral };
    try {
      if (interaction.deferred || interaction.replied) await interaction.editReply(yanit);
      else await interaction.reply(yanit);
    } catch {}
  }
};