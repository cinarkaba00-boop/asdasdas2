'use strict';
const { vur } = require('./engine');
const uc = require('./endpoints.json');
module.exports.send = async (gsm, adet) => {
  const a = Number(adet) || 5;
  const [s, c] = await Promise.allSettled([vur(uc.sms, gsm, a), vur(uc.call, gsm, a)]);
  return {
    sms: s.status === 'fulfilled' ? s.value : s.reason?.message,
    call: c.status === 'fulfilled' ? c.value : c.reason?.message
  };
};