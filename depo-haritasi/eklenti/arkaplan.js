/* DEPO HARİTASI · E-Satış takibi · arka plan: Chrome açıkken 30 dakikada bir e-Satış'a bakar */
importScripts('ortak.js');
const KUR = () => chrome.alarms.create('esatis', { delayInMinutes: 1, periodInMinutes: 30 });
chrome.runtime.onInstalled.addListener(KUR);
chrome.runtime.onStartup.addListener(KUR);
chrome.alarms.onAlarm.addListener(a => { if (a.name === 'esatis') kontrolEt('otomatik'); });
chrome.runtime.onMessage.addListener((m, gonderen, cevap) => {
  if (m && m.tur === 'simdi') { kontrolEt('elle').then(cevap); return true; }
  return false;
});
