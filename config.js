'use strict';
require('dotenv').config();
const e = process.env;

module.exports = {
  token: e.DISCORD_TOKEN || '',
  prefix: e.PREFIX || 'a!',
  cooldownMs: Number(e.COOLDOWN_MS || 15000),
  maxConcurrent: Number(e.MAX_CONCURRENT || 6),

  apinoktam: {
    baseUrl: e.APINOKTAM_BASE || 'https://api.apinoktam.erenozdemir.com.tr/v1',
    apiKey: e.APINOKTAM_KEY || ''
  },

  sorgu: {
    baseUrl: e.SORGU_BASE_URL || '',
    apiKey: e.SORGU_API_KEY || '',
    authHeader: e.SORGU_AUTH_HEADER || 'Authorization',
    authPrefix: e.SORGU_AUTH_PREFIX || 'Bearer ',
    endpoints: {
      adsoyad: e.SORGU_EP_ADSOYAD || '',
      adsoyadililce: e.SORGU_EP_ADSOYADILILCE || '',
      tc: e.SORGU_EP_TC || '',
      tcgms: e.SORGU_EP_TCGSM || '',
      gsmtc: e.SORGU_EP_GSMTC || '',
      aile: e.SORGU_EP_AILE || '',
      adres: e.SORGU_EP_ADRES || '',
      sulale: e.SORGU_EP_SULALE || '',
      eokul: e.SORGU_EP_EOKUL || '',
      tapu: e.SORGU_EP_TAPU || '',
      plaka: e.SORGU_EP_PLAKA || ''
    }
  },

  ipinfoToken: e.IPINFO_TOKEN || '',
  stripeKey: e.STRIPE_PK || ''
};