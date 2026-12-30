'use strict';
module.exports = {
  sms: (gsm, adet) => require('./sms').send(gsm, adet),
  call: (gsm, adet) => require('./call').send(gsm, adet),
  smscall: (gsm, adet) => require('./smscall').send(gsm, adet)
};