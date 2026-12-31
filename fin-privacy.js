(function(root){
  'use strict';
  // Run on both sides of the POST boundary. Finance questions only, never pasted identifiers.
  function screen(value){
    if(typeof value!=='string')return '';
    const s=value.normalize('NFKC').replace(/\s+/g,' ').trim();
    if(!s||s.length>280||/[\p{C}<>{}@|\\]|https?:|www\.|sk[-_]|[a-z]+\d{5}|[\d][\d. ()+-]{5,}\d/iu.test(s))return '';
    if(/\b(?:otp|pin|cvv|iban|passcode|password|credentials?|token|secret|phone|address|email|passport|identity|api key|account (?:no|number)|card (?:no|number)|my name|i am called|contact|adam|hassan)\b/i.test(s))return '';
    if(/(?:\d[\s.-]*){4,}/.test(s.replace(/(?:AED\s*[\d,]+|[\d,]+\s*(?:AED|dirhams?))\b/gi,m=>m.replace(/\D/g,'').length<=6?'':m)))return '';
    return s;
  }
  if(typeof module!=='undefined')module.exports=screen;else root.screenFinQuestion=screen;
})(typeof globalThis!=='undefined'?globalThis:this);
