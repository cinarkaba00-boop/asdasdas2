'use strict';
const axios = require('axios');
const { limit, bekle } = require('./queue');

const ajan = axios.create({
  timeout: 15000,
  headers: { 'User-Agent': 'SorguBot/2.0 (+discord)', Accept: 'application/json' },
  validateStatus: () => true,
  maxRedirects: 5
});

async function istek(cfg, { retries = 2 } = {}) {
  let sonHata;
  for (let i = 0; i <= retries; i++) {
    try {
      const r = await limit(() => ajan.request(cfg));
      if (r.status >= 500 && i < retries) { await bekle(500 * (i + 1)); continue; }
      return r;
    } catch (hata) {
      sonHata = hata;
      if (i < retries) await bekle(500 * (i + 1));
    }
  }
  throw sonHata;
}

const get = (url, cfg = {}, opt) => istek({ ...cfg, url, method: 'GET' }, opt);
const post = (url, data, cfg = {}, opt) => istek({ ...cfg, url, data, method: 'POST' }, opt);

module.exports = { get, post };