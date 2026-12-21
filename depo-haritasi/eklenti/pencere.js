/* DEPO HARİTASI · E-Satış takibi · eklenti penceresi */
const $ = id => document.getElementById(id);
function sonCiz(son) {
  const k = $('son'); if (!son) { k.hidden = true; return; }
  k.hidden = false; k.textContent = '';
  const z = document.createElement('div'); z.className = 'not';
  z.textContent = 'Son bakış: ' + new Date(son.zaman).toLocaleString('tr-TR') + (son.neden === 'elle' ? ' (elle)' : ' (kendiliğinden)');
  k.appendChild(z);
  (son.mesaj || []).forEach(m => { const d = document.createElement('div'); d.textContent = m; k.appendChild(d); });
}
async function ciz() {
  const { anahtar, son } = await chrome.storage.local.get(['anahtar', 'son']);
  $('anahtar-alani').hidden = !!anahtar; $('anahtar-tamam').hidden = !anahtar;
  sonCiz(son);
}
$('kaydet').onclick = async () => {
  const a = $('anahtar').value.trim();
  if (!/^[0-9a-f]{32,128}$/i.test(a)) { sonCiz({ zaman: Date.now(), neden: 'elle', mesaj: ['✕ Anahtar biçimi yanlış. DEPO HARİTASI › İstif kontrol paneli › E-Satış ihaleleri › "Chrome eklentisi" bölümündeki "Anahtarı kopyala" düğmesiyle kopyalayıp yapıştırın.'] }); return; }
  await chrome.storage.local.set({ anahtar: a }); $('anahtar').value = ''; ciz();
};
$('degistir').onclick = () => { $('anahtar-alani').hidden = false; $('anahtar-tamam').hidden = true; $('anahtar').focus(); };
$('simdi').onclick = async () => {
  const b = $('simdi'); b.disabled = true; b.textContent = '⏳ Bakılıyor…';
  try { const son = await chrome.runtime.sendMessage({ tur: 'simdi' }); if (son && !son.mesgul) sonCiz(son); }
  finally { b.disabled = false; b.textContent = 'Şimdi kontrol et'; }
};
ciz();
