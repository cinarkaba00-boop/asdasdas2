'use strict';
const P = require('./providers');

const tcGirdi = (opsiyonel = false) => ([
  { id: 'tc', label: 'TC Kimlik No', placeholder: '11 hane', min: 11, max: 11, required: !opsiyonel }
]);

module.exports = {
  adsoyad: {
    label: 'Ad Soyad Sorgu',
    inputs: [
      { id: 'ad', label: 'Ad', placeholder: 'Ahmet' },
      { id: 'soyad', label: 'Soyad', placeholder: 'Yılmaz' }
    ],
    run: async (v) => {
      const d = await P.sorgu('adsoyad', { ad: v.ad, soyad: v.soyad });
      if (!d) throw new Error('Panel gerekli (SORGU_EP_ADSOYAD).');
      return d;
    }
  },
  adsoyadililce: {
    label: 'Ad Soyad İl İlçe Sorgu',
    inputs: [
      { id: 'ad', label: 'Ad', placeholder: 'Ahmet' },
      { id: 'soyad', label: 'Soyad', placeholder: 'Yılmaz' },
      { id: 'il', label: 'İl', placeholder: 'İstanbul' },
      { id: 'ilce', label: 'İlçe', placeholder: 'Kadıköy' }
    ],
    run: async (v) => {
      const il = await P.apinoktam('cografya/il', v.il).catch(() => null);
      const d = await P.sorgu('adsoyadililce', v);
      if (!d) throw new Error('Panel gerekli (SORGU_EP_ADSOYADILILCE).');
      return { il: v.il, ilce: v.ilce, ilDogrulama: il, sonuc: d };
    }
  },
  tc: {
    label: 'TC Sorgu',
    inputs: [
      ...tcGirdi(),
      { id: 'ad', label: 'Ad (opsiyonel)', placeholder: 'NVi için', required: false },
      { id: 'soyad', label: 'Soyad (opsiyonel)', placeholder: 'NVi için', required: false },
      { id: 'yil', label: 'Doğum Yılı (opsiyonel)', placeholder: '1990', min: 4, max: 4, required: false }
    ],
    run: (v) => P.tc(v.tc, v.ad, v.soyad, v.yil)
  },
  ippro: {
    label: 'IP Sorgu Pro',
    inputs: [{ id: 'ip', label: 'IP Adresi', placeholder: '85.34.12.9' }],
    run: (v) => P.ip(v.ip)
  },
  ipsorgu: {
    label: 'IP Sorgu',
    inputs: [{ id: 'ip', label: 'IP Adresi', placeholder: '85.34.12.9' }],
    run: (v) => P.ip(v.ip)
  },
  tcgms: {
    label: 'TC → GSM',
    inputs: tcGirdi(),
    run: (v) => P.tcgms(v.tc)
  },
  gsmtc: {
    label: 'GSM → TC',
    inputs: [{ id: 'gsm', label: 'Telefon Numarası', placeholder: '05XX XXX XX XX' }],
    run: (v) => P.gsmtc(v.gsm.replace(/\D/g, ''))
  },
  aile: { label: 'Aile Pro', inputs: tcGirdi(), run: (v) => P.aile(v.tc) },
  adres: { label: 'Adres Sorgu', inputs: tcGirdi(), run: (v) => P.adres(v.tc) },
  sulale: { label: 'Sülale Sorgu', inputs: tcGirdi(), run: (v) => P.sulale(v.tc) },
  eokul: { label: 'E-Okul Sorgu', inputs: tcGirdi(), run: (v) => P.eokul(v.tc) },
  tapu: { label: 'Tapu Sorgu', inputs: tcGirdi(), run: (v) => P.tapu(v.tc) },
  plaka: {
    label: 'Plaka Sorgu',
    inputs: [{ id: 'plaka', label: 'Plaka', placeholder: '34 ABC 123' }],
    run: (v) => P.plaka(v.plaka)
  },
  discordid: {
    label: 'Discord ID Sorgu',
    inputs: [{ id: 'id', label: 'Discord Kullanıcı ID', placeholder: '123456789012345678', min: 17, max: 20 }],
    run: (v) => P.discordId(v.id)
  },
  sitelog: {
    label: 'Site Log Sorgu',
    inputs: [{ id: 'site', label: 'Site Adresi', placeholder: 'roblox.com' }],
    run: (v) => P.siteLog(v.site)
  },
  iban: {
    label: 'IBAN Sorgu',
    inputs: [{ id: 'iban', label: 'IBAN', placeholder: 'TR00 0000 0000 0000 0000 0000 00' }],
    run: (v) => P.iban(v.iban)
  },
  cccheck: {
    label: 'CC Check',
    inputs: [
      { id: 'kart', label: 'Kart Numarası', placeholder: '4242 4242 4242 4242' },
      { id: 'ay', label: 'Ay (AA)', placeholder: '12', min: 1, max: 2 },
      { id: 'yil', label: 'Yıl (YY/YYYY)', placeholder: '29', min: 2, max: 4 },
      { id: 'cvc', label: 'CVC', placeholder: '123', min: 3, max: 4 }
    ],
    run: (v) => P.ccCheck(v.kart, v.ay, v.yil, v.cvc)
  },
  smsbomb: {
    label: 'SMS Bomb',
    inputs: [
      { id: 'gsm', label: 'Telefon Numarası', placeholder: '05XX XXX XX XX' },
      { id: 'adet', label: 'Adet (opsiyonel)', placeholder: '10', required: false }
    ],
    run: (v) => require('../bombs').sms(v.gsm, v.adet)
  },
  callbomb: {
    label: 'Call Bomb',
    inputs: [
      { id: 'gsm', label: 'Telefon Numarası', placeholder: '05XX XXX XX XX' },
      { id: 'adet', label: 'Adet (opsiyonel)', placeholder: '5', required: false }
    ],
    run: (v) => require('../bombs').call(v.gsm, v.adet)
  },
  smscall: {
    label: 'SMS + Call Bomb',
    inputs: [
      { id: 'gsm', label: 'Telefon Numarası', placeholder: '05XX XXX XX XX' },
      { id: 'adet', label: 'Adet (opsiyonel)', placeholder: '5', required: false }
    ],
    run: (v) => require('../bombs').smscall(v.gsm, v.adet)
  }
};