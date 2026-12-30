'use strict';
const { maxConcurrent } = require('../config');

let aktif = 0;
const kuyruk = [];

function ilerle() {
  if (aktif >= maxConcurrent) return;
  const is = kuyruk.shift();
  if (!is) return;
  aktif++;
  is.run().then(is.resolve, is.reject).finally(() => { aktif--; ilerle(); });
}

const limit = (fn) => new Promise((resolve, reject) => { kuyruk.push({ run: fn, resolve, reject }); ilerle(); });
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

module.exports = { limit, bekle };