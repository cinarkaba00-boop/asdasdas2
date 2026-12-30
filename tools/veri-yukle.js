'use strict';
const fs = require('fs');
const path = require('path');

const KOK = path.join(__dirname, '..');
const VERI = path.join(KOK, 'veri');
const DATA = path.join(KOK, 'data');
if (!fs.existsSync(DATA)) fs.mkdirSync(DATA, { recursive: true });
if (!fs.existsSync(VERI)) { console.error('veri/ klasoru yok. Icine dosyalari at.'); process.exit(1); }

const ID_RE = /^\d{17,20}$/;
const IP_RE = /^\d{1,3}(\.\d{1,3}){3}$/;
const MAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
const ETIKET_RE = /#\d{1,5}$/;
const TARIH_RE = /^\d{4}-\d{2}-\d{2}/;

const dcDosya = path.join(DATA, 'dcveri.json');
const siteDosya = path.join(DATA, 'siteler.json');
const dc = fs.existsSync(dcDosya) ? (JSON.parse(fs.readFileSync(dcDosya, 'utf8')) || {}) : {};
const site = fs.existsSync(siteDosya) ? (JSON.parse(fs.readFileSync(siteDosya, 'utf8')) || {}) : {};

let dcSayi = 0, siteSayi = 0, atlanan = 0;

function ekle(id, alan, deger) {
  if (!deger) return;
  const t = String(deger).replace(/^["']|["']$/g, '').trim();
  if (!t) return;
  dc[id] = dc[id] || {};
  dc[id][alan] = [...new Set([...(dc[id][alan] || []), t])];
}

function dcSatir(s) {
  if (s.startsWith('{')) {
    let o; try { o = JSON.parse(s); } catch { return false; }
    const id = [o.username, o.discordid, o.id, o.discord_id].find((x) => x && ID_RE.test(String(x)));
    if (!id) return false;
    const ip = [o.timestamp, o.ip, o.last_ip, o.ip_adres].find((x) => x && IP_RE.test(String(x)));
    const tag = [o.ip, o.tag, o.kullanici, o.username].find((x) => x && ETIKET_RE.test(String(x)));
    const mail = Object.values(o).find((x) => typeof x === 'string' && MAIL_RE.test(x));
    ekle(id, 'ip', ip);
    ekle(id, 'etiket', tag);
    ekle(id, 'eposta', mail);
    dcSayi++;
    return true;
  }

  const p = s.split(/[,;|\t:]/).map((x) => x.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
  if (p.length < 2) return false;

  const id = p.find((x) => ID_RE.test(x));
  if (!id) return false;

  const ip = p.find((x) => IP_RE.test(x));
  const mail = p.find((x) => MAIL_RE.test(x));
  const tag = p.find((x) => ETIKET_RE.test(x));
  const sifre = p.find((x) => x !== id && x !== ip && x !== mail && x !== tag && !TARIH_RE.test(x) && x.length >= 5);

  ekle(id, 'ip', ip);
  ekle(id, 'eposta', mail);
  ekle(id, 'etiket', tag);
  ekle(id, 'sifre', sifre);
  dcSayi++;
  return true;
}

function siteSatir(s) {
  const i = s.indexOf(':');
  if (i < 1) return false;
  let domain = s.slice(0, i).trim().toLowerCase();
  if (!domain.includes('.')) return false;
  domain = domain.replace(/^https?:\/\//, '').split('/')[0].replace(/^www\./, '');
  const parca = s.slice(i + 1).split(':');
  const kullanici = (parca[0] || '').trim();
  const sifre = parca.slice(1).join(':').trim();
  if (!kullanici || !sifre) return false;
  site[domain] = site[domain] || [];
  if (!site[domain].some((x) => x.kullanici === kullanici && x.sifre === sifre)) {
    site[domain].push({ kullanici, sifre, url: 'https://' + domain });
    siteSayi++;
  }
  return true;
}

for (const dosya of fs.readdirSync(VERI)) {
  const yol = path.join(VERI, dosya);
  if (!fs.statSync(yol).isFile()) continue;
  const ad = dosya.toLowerCase();
  const siteMu = /(log|site|96376|83610)/.test(ad);
  const satirlar = fs.readFileSync(yol, 'utf8').split(/\r?\n/);
  let okSayi = 0;
  for (const ham of satirlar) {
    const s = ham.trim();
    if (!s || s.startsWith('Created By')) { atlanan++; continue; }
    const ok = siteMu ? siteSatir(s) : dcSatir(s);
    if (ok) okSayi++; else atlanan++;
  }
  console.log(`${dosya}: ${okSayi} satir islendi`);
}

fs.writeFileSync(dcDosya, JSON.stringify(dc, null, 0));
fs.writeFileSync(siteDosya, JSON.stringify(site, null, 0));
console.log(`\nBitti. ${dcSayi} dc satiri, ${siteSayi} site hesabi, ${atlanan} satir atlandi.`);
console.log(`Kayitli ID: ${Object.keys(dc).length} | Kayitli site: ${Object.keys(site).length}`);