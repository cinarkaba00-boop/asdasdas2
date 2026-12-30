'use strict';
const cfg = require('../config');
const { get, post } = require('./http');
const L = require('./local');

const YOK = 'Sağlayıcı anahtarı yok (.env → SORGU_BASE_URL + SORGU_EP_*).';

/* ---------- apinoktam (ücretsiz kredili) ---------- */
async function apinoktam(yol, deger) {
  if (!cfg.apinoktam.apiKey) return null;
  const taban = cfg.apinoktam.baseUrl.replace(/\/+$/, '');
  const adaylar = [
    `${taban}/${yol}/${encodeURIComponent(deger)}`,
    `${taban}/${yol}?${yol}=${encodeURIComponent(deger)}`,
    `${taban}/${yol}?value=${encodeURIComponent(deger)}`
  ];
  for (const url of adaylar) {
    const r = await get(url, {
      headers: { Authorization: `Bearer ${cfg.apinoktam.apiKey}`, Accept: 'application/json' }
    }).catch(() => null);
    if (r && r.status === 200 && r.data) return r.data;
  }
  return null;
}

/* ---------- panel adaptörü ---------- */
function panelBasliklari() {
  const h = { Accept: 'application/json' };
  if (cfg.sorgu.apiKey) h[cfg.sorgu.authHeader] = `${cfg.sorgu.authPrefix}${cfg.sorgu.apiKey}`;
  return h;
}

async function sorgu(anahtar, params = {}) {
  const yol = cfg.sorgu.endpoints[anahtar];
  if (!cfg.sorgu.baseUrl || !yol) return null;
  const url = cfg.sorgu.baseUrl.replace(/\/+$/, '') + (yol.startsWith('/') ? yol : '/' + yol);
  const r = await get(url, { headers: panelBasliklari(), params });
  if (r.status === 401 || r.status === 403) throw new Error('Panel anahtarı geçersiz.');
  if (r.status === 429) throw new Error('Panel kotası doldu.');
  if (r.status >= 400) throw new Error(`Panel hatası ${r.status}`);
  return r.data;
}

/* ---------- IP ---------- */
async function ip(adres) {
  const uclar = [
    { url: `https://ipinfo.io/${adres}/json`, params: cfg.ipinfoToken ? { token: cfg.ipinfoToken } : {} },
    { url: `https://ipwho.is/${adres}` },
    { url: `http://ip-api.com/json/${adres}`, params: { fields: '66846719' } }
  ];
  for (const u of uclar) {
    const r = await get(u.url, { params: u.params }).catch(() => null);
    if (!r || r.status !== 200 || !r.data) continue;
    if (r.data.bogon || r.data.success === false || r.data.status === 'fail') continue;
    return { kaynak: new URL(u.url).hostname, ...r.data };
  }
  throw new Error('IP bilgisi alınamadı (geçersiz IP veya servis limiti).');
}

/* ---------- IBAN ---------- */
async function iban(no) {
  const yerel = L.ibanGecerli(no);
  const out = {
    iban: yerel.temiz || no,
    gecerli: yerel.ok,
    sebep: yerel.sebep || undefined,
    banka: yerel.temiz ? L.BANKALAR[yerel.temiz.slice(4, 9)] || 'Bilinmeyen banka kodu' : undefined
  };

  if (yerel.ok) {
    const ac = await apinoktam('iban', yerel.temiz);
    if (ac) out.apinoktam = ac;
    const ob = await get(`https://openiban.com/validate/${yerel.temiz}`, {
      params: { getBIC: true, validateBankCode: true }
    }).catch(() => null);
    if (ob?.data) { out.bic = ob.data.bankData?.bic; out.openiban = ob.data.valid; }
  }

  const ek = await sorgu('iban', { iban: yerel.temiz || no }).catch(() => null);
  if (ek) out.panel = ek;
  return out;
}

/* ---------- Plaka ---------- */
async function plaka(girdi) {
  const kod = Number(String(girdi).replace(/\D/g, '').slice(0, 2));
  const out = { plaka: String(girdi).toUpperCase().trim(), ilKodu: kod || null, il: L.PLAKALAR[kod] || null };

  const ac = await apinoktam('plaka', kod);
  if (ac) out.apinoktam = ac;

  const ek = await sorgu('plaka', { plaka: out.plaka }).catch(() => null);
  if (ek) out.aracKaydi = ek;
  else out.not = 'Araç sahibi bilgisi için panel gerekli; il eşleşmesi yerelden yapıldı.';
  return out;
}

/* ---------- TC ---------- */
async function tc(numara, ad, soyad, yil) {
  const out = { tc: numara, checksumGecerli: L.tcGecerli(numara) };

  const ac = await apinoktam('tckimlik', numara);
  if (ac) out.apinoktam = ac;

  if (ad && soyad && yil) {
    const nvi = await nviDogrula(numara, ad, soyad, yil).catch(() => null);
    if (nvi) out.nviDogrulama = nvi;
  }

  const ek = await sorgu('tc', { tc: numara }).catch(() => null);
  if (ek) out.kayit = ek;
  else out.not = YOK;
  return out;
}

async function nviDogrula(tcNo, ad, soyad, yil) {
  const buyuk = (s) => s.toLocaleUpperCase('tr-TR');
  const xml = `<?xml version="1.0" encoding="utf-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body>
<TCKimlikNoDogrula xmlns="http://tckimlik.nvi.gov.tr/WS"><TCKimlikNo>${tcNo}</TCKimlikNo>
<Ad>${buyuk(ad)}</Ad><Soyad>${buyuk(soyad)}</Soyad><DogumYili>${yil}</DogumYili>
</TCKimlikNoDogrula></soap:Body></soap:Envelope>`;
  const r = await post('https://tckimlik.nvi.gov.tr/Service/KPSPublic.asmx', xml, {
    headers: {
      'Content-Type': 'text/xml; charset=utf-8',
      SOAPAction: 'http://tckimlik.nvi.gov.tr/WS/TCKimlikNoDogrula'
    }
  });
  const m = String(r.data).match(/Result>(true|false)</i);
  return { dogrulandi: m ? m[1] === 'true' : null };
}

/* ---------- Discord ID ---------- */
async function discordId(id) {
  const out = {};
  const b = await get(`https://discord.com/api/v10/users/${id}`, {
    headers: { Authorization: `Bot ${cfg.token}` }
  });
  if (b.status === 200) {
    out.kullanici = b.data;
    if (b.data.created_at) out.hesapYasiGun = Math.floor((Date.now() - new Date(b.data.created_at)) / 86400000);
  } else out.discordApi = `HTTP ${b.status}`;

  const j = await get(`https://japi.rest/discord/v1/user/${id}`);
  if (j.status === 200 && j.data?.data) out.profil = j.data.data;
  if (!out.kullanici && !out.profil) throw new Error('Kullanıcı bulunamadı (ID hatalı olabilir).');
  return out;
}

/* ---------- Site ---------- */
async function siteLog(girdi) {
  const d = String(girdi).replace(/^https?:\/\//i, '').replace(/\/.*$/, '').trim();
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(d)) throw new Error('Geçersiz domain.');
  const [rdap, whois, dns] = await Promise.allSettled([
    get(`https://rdap.org/domain/${d}`),
    get('https://api.hackertarget.com/whois/', { params: { q: d } }),
    get('https://api.hackertarget.com/dnslookup/', { params: { q: d } })
  ]);
  const out = { domain: d };
  if (rdap.status === 'fulfilled' && rdap.value.status === 200) out.rdap = rdap.value.data;
  if (whois.status === 'fulfilled' && whois.value.status === 200) out.whois = String(whois.value.data).slice(0, 8000);
  if (dns.status === 'fulfilled' && dns.value.status === 200) out.dns = String(dns.value.data).slice(0, 4000);
  if (!out.rdap && !out.whois && !out.dns) throw new Error('Domain kaydı bulunamadı.');
  return out;
}

/* ---------- CC ---------- */
async function ccCheck(kart, ay, yil, cvc) {
  const n = String(kart).replace(/\D/g, '');
  const out = {
    kart: `**** **** **** ${n.slice(-4)}`,
    marka: L.marka(n),
    luhn: L.luhn(n),
    sonKullanma: `${String(ay).padStart(2, '0')}/${yil}`,
    durum: 'OFFLINE'
  };

  const bin = await get(`https://lookup.binlist.net/${n.slice(0, 8)}`, {
    headers: { 'Accept-Version': '3' }
  }).catch(() => null);
  if (bin?.status === 200 && bin.data) {
    out.bin = { sema: bin.data.scheme, tip: bin.data.type, banka: bin.data.bank?.name, ulke: bin.data.country?.name };
  }

  if (!out.luhn) { out.mesaj = 'Luhn hatası — numara geçersiz.'; return out; }
  if (!cfg.stripeKey) { out.mesaj = 'STRIPE_PK yok; sadece format/BIN kontrolü.'; return out; }

  const govde = new URLSearchParams({
    'card[number]': n,
    'card[exp_month]': String(ay).padStart(2, '0'),
    'card[exp_year]': String(yil).length === 2 ? `20${yil}` : String(yil),
    'card[cvc]': String(cvc)
  });
  const r = await post('https://api.stripe.com/v1/tokens', govde.toString(), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  });
  if (r.status === 200 && r.data?.id) { out.durum = 'LIVE'; out.mesaj = 'Kart geçerli (Stripe token).'; }
  else out.mesaj = r.data?.error?.message || 'Kart reddedildi.';
  return out;
}

/* ---------- panel zorunlu modüller ---------- */
const panelZorunlu = (anahtar, etiket, param) => async (deger) => {
  const d = await sorgu(anahtar, { [param]: deger });
  if (!d) throw new Error(`${etiket}: ${YOK}`);
  return d;
};

module.exports = {
  ip, iban, plaka, tc, discordId, siteLog, ccCheck, sorgu, apinoktam,
  adsoyad: panelZorunlu('adsoyad', 'Ad soyad', 'ad'),
  tcgms: panelZorunlu('tcgms', 'TC→GSM', 'tc'),
  gsmtc: panelZorunlu('gsmtc', 'GSM→TC', 'gsm'),
  aile: panelZorunlu('aile', 'Aile', 'tc'),
  adres: panelZorunlu('adres', 'Adres', 'tc'),
  sulale: panelZorunlu('sulale', 'Sülale', 'tc'),
  eokul: panelZorunlu('eokul', 'E-okul', 'tc'),
  tapu: panelZorunlu('tapu', 'Tapu', 'tc')
};