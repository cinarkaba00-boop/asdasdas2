'use strict';
const { vur } = require('./engine');
const uc = require('./endpoints.json');
module.exports.send = (gsm, adet) => vur(uc.call, gsm, Number(adet) || 5);