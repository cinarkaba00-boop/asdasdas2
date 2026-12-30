'use strict';

function tcGecerli(tc) {
  if (!/^[1-9][0-9]{10}$/.test(tc)) return false;
  const d = tc.split('').map(Number);
  const tek = d[0] + d[2] + d[4] + d[6] + d[8];
  const cift = d[1] + d[3] + d[5] + d[7];
  if ((tek * 7 - cift) % 10 !== d[9]) return false;
  return d.slice(0, 10).reduce((a, b) => a + b, 0) % 10 === d[10];
}

const BANKALAR = {
  '00010': 'T.C. Ziraat Bankası', '00012': 'T.C. Halkbank', '00015': 'T.C. Vakıfbank',
  '00032': 'Türk Ekonomi Bankası', '00046': 'Akbank', '00059': 'Şekerbank',
  '00062': 'Garanti BBVA', '00064': 'Türkiye İş Bankası', '00067': 'Yapı Kredi',
  '00092': 'Citibank', '00099': 'ING Bank', '00103': 'Fibabanka',
  '00111': 'QNB Finansbank', '00123': 'HSBC', '00134': 'Denizbank',
  '00135': 'Anadolubank', '00203': 'Odeabank', '00209': 'Türkiye Finans'
};

function ibanGecerli(iban) {
  const s = String(iban).replace(/\s+/g, '').toUpperCase();
  if (!/^TR\d{24}$/.test(s)) return { ok: false, sebep: 'TR + 24 hane formatına uymuyor' };
  const yer = s.slice(4) + s.slice(0, 4);
  const sayi = yer.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  let kalan = 0;
  for (const ch of sayi) kalan = (kalan * 10 + Number(ch)) % 97;
  return { ok: kalan === 1, sebep: kalan === 1 ? null : 'mod-97 checksum hatası', temiz: s };
}

function luhn(kart) {
  const n = String(kart).replace(/\D/g, '');
  if (n.length < 12 || n.length > 19) return false;
  let t = 0;
  for (let i = 0; i < n.length; i++) {
    let d = Number(n[n.length - 1 - i]);
    if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9; }
    t += d;
  }
  return t % 10 === 0;
}

function marka(kart) {
  const n = String(kart).replace(/\D/g, '');
  if (/^4/.test(n)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(n)) return 'Mastercard';
  if (/^3[47]/.test(n)) return 'Amex';
  if (/^9792/.test(n)) return 'Troy';
  if (/^6(011|5)/.test(n)) return 'Discover';
  return 'Bilinmiyor';
}

const PLAKALAR = {
  1:'Adana',2:'Adıyaman',3:'Afyonkarahisar',4:'Ağrı',5:'Amasya',6:'Ankara',7:'Antalya',8:'Artvin',
  9:'Aydın',10:'Balıkesir',11:'Bilecik',12:'Bingöl',13:'Bitlis',14:'Bolu',15:'Burdur',16:'Bursa',
  17:'Çanakkale',18:'Çankırı',19:'Çorum',20:'Denizli',21:'Diyarbakır',22:'Edirne',23:'Elazığ',
  24:'Erzincan',25:'Erzurum',26:'Eskişehir',27:'Gaziantep',28:'Giresun',29:'Gümüşhane',30:'Hakkâri',
  31:'Hatay',32:'Isparta',33:'Mersin',34:'İstanbul',35:'İzmir',36:'Kars',37:'Kastamonu',38:'Kayseri',
  39:'Kırklareli',40:'Kırşehir',41:'Kocaeli',42:'Konya',43:'Kütahya',44:'Malatya',45:'Manisa',
  46:'Kahramanmaraş',47:'Mardin',48:'Muğla',49:'Muş',50:'Nevşehir',51:'Niğde',52:'Ordu',53:'Rize',
  54:'Sakarya',55:'Samsun',56:'Siirt',57:'Sinop',58:'Sivas',59:'Tekirdağ',60:'Tokat',61:'Trabzon',
  62:'Tunceli',63:'Şanlıurfa',64:'Uşak',65:'Van',66:'Yozgat',67:'Zonguldak',68:'Aksaray',
  69:'Bayburt',70:'Karaman',71:'Kırıkkale',72:'Batman',73:'Şırnak',74:'Bartın',75:'Ardahan',
  76:'Iğdır',77:'Yalova',78:'Karabük',79:'Kilis',80:'Osmaniye',81:'Düzce'
};

module.exports = { tcGecerli, ibanGecerli, luhn, marka, PLAKALAR, BANKALAR };