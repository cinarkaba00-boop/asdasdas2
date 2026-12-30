'use strict';
const { AttachmentBuilder, EmbedBuilder } = require('discord.js');

const slug = (s) => s.toLowerCase()
  .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i')
  .replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'sonuc';

const pretty = (d) => {
  if (typeof d === 'string') return d;
  try { return JSON.stringify(d, null, 2); } catch { return String(d); }
};

function chunk(text, boyut = 1800) {
  const out = [];
  for (let i = 0; i < text.length; i += boyut) out.push(text.slice(i, i + boyut));
  return out.length ? out : [''];
}

function txtBaslikli(baslik, govde) {
  const zaman = new Date().toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' });
  return Buffer.from(`${baslik}\n${'='.repeat(Math.min(baslik.length, 60))}\nTarih: ${zaman}\n\n${govde}`, 'utf8');
}

async function teslimEt(kullanici, baslik, govde, not) {
  const icerik = pretty(govde);
  const parcalar = chunk(icerik);
  const dosyalar = parcalar.slice(0, 5).map((p, i) =>
    new AttachmentBuilder(txtBaslikli(baslik, p), {
      name: `${slug(baslik)}${parcalar.length > 1 ? `-${i + 1}` : ''}.txt`
    })
  );

  const embed = new EmbedBuilder()
    .setColor(0x2b2d31)
    .setTitle(`📄 ${baslik}`)
    .setDescription(not || 'Sonuç txt dosyası olarak eklendi.')
    .setFooter({ text: 'Sorgu Bot' })
    .setTimestamp();

  try {
    await kullanici.send({ embeds: [embed], files: dosyalar });
    return true;
  } catch {
    return false;
  }
}

module.exports = { teslimEt, pretty };