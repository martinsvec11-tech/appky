/* Obal, který zobrazí appku z Google Apps Script na celou obrazovku.
   Neobsahuje žádná data. Adresu appky si pamatuje jen zařízení, kde ji uživatel zadal. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), KLIC = 'obal-' + document.body.dataset.klic;
  const ID = /^AKfyc[A-Za-z0-9_-]{30,120}$/; // nic jiného než Apps Script obal neotevře
  const zAdresy = s => { const m = String(s).trim().match(/^https:\/\/script\.google\.com\/macros\/(?:u\/\d+\/)?s\/([A-Za-z0-9_-]+)\/exec(?:[?#].*)?$/), id = m ? m[1] : String(s).trim(); return ID.test(id) ? id : ''; };
  const cti = () => { try { return zAdresy(localStorage.getItem(KLIC) || ''); } catch (e) { return ''; } };
  const pis = id => { try { localStorage.setItem(KLIC, id); } catch (e) { /* jen do zavření */ } };
  const url = id => 'https://script.google.com/macros/s/' + id + '/exec';
  const jakoAppka = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
  // návody se liší pro mobil a počítač
  const mobil = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  document.querySelectorAll('[data-kde]').forEach(x => { x.hidden = x.dataset.kde !== (mobil ? 'mobil' : 'pc'); });
  let id = cti(), bezi = false, cas = 0, okno = null, chceInstal = !jakoAppka;
  try { if (sessionStorage.getItem(KLIC + '-bez')) chceInstal = false; } catch (e) { /* nevadí */ }

  function ukaz(co, text) {
    ['f-adresa', 'zmena', 'instal', 'pomoc'].forEach(x => { $(x).hidden = x !== co; });
    if (text) $('stav').textContent = text;
    $('kryt').hidden = false;
  }
  function otevri() {
    clearTimeout(cas); bezi = false;
    $('p-prihl').href = url(id);
    okno = document.createElement('iframe');
    okno.title = document.title;
    okno.allow = 'clipboard-write *; web-share *';
    okno.src = url(id) + '?obal=1';
    $('ram').replaceChildren(okno);
    ukaz(chceInstal ? 'instal' : '', 'Otevírám deník…');
    cas = setTimeout(() => { if (!bezi) ukaz('pomoc', 'Deník se neotevřel. Nejspíš nejsi v Chromu přihlášený ke svému Google účtu.'); }, 20000);
  }
  // deník se ozve, jakmile se uvnitř rozběhne
  addEventListener('message', e => {
    if (!/^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/.test(e.origin) || !e.data || e.data.denik !== 'bezi') return;
    bezi = true; clearTimeout(cas);
    if (chceInstal) ukaz('instal', 'Deník uvnitř funguje. Teď ho nainstaluj.'); else $('kryt').hidden = true;
  });

  $('f-adresa').addEventListener('submit', e => {
    e.preventDefault();
    const n = zAdresy($('adresa').value);
    if (!n) { $('stav').textContent = 'Tohle není adresa deníku. Začíná https://script.google.com/ a končí /exec.'; return; }
    id = n; pis(id); otevri();
  });
  $('p-znovu').onclick = otevri;
  $('p-skryt').onclick = () => { $('kryt').hidden = true; };
  $('p-adresa').onclick = () => { $('adresa').value = ''; ukaz('f-adresa', 'Vlož novou adresu deníku.'); };
  $('i-dal').onclick = () => { chceInstal = false; try { sessionStorage.setItem(KLIC + '-bez', '1'); } catch (e) { /* nevadí */ } if (bezi) $('kryt').hidden = true; else ukaz('', 'Otevírám deník…'); };

  let nabidka = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); nabidka = e; $('i-btn').hidden = false; $('i-navod').hidden = true; });
  $('i-btn').onclick = async () => {
    if (!nabidka) return;
    const n = nabidka; nabidka = null; $('i-btn').hidden = true; $('i-navod').hidden = false;
    n.prompt(); await n.userChoice;
  };
  addEventListener('appinstalled', () => { ukaz('instal', 'Nainstalováno. Deník teď otevírej z jeho ikony.'); $('i-btn').hidden = true; $('i-navod').hidden = true; });

  // odkaz s adresou: …/denik/#a=<kód nasazení>. Část za # se nikam neposílá.
  const zOdkazu = zAdresy((location.hash.match(/^#a=(.+)$/) || [])[1] || '');
  if (location.hash) history.replaceState(null, '', location.pathname);
  if (zOdkazu && id && zOdkazu !== id) {
    ukaz('zmena', 'Tenhle odkaz chce změnit adresu tvého deníku. Souhlas jen tehdy, když jsi o to sám požádal.');
    const nova = zOdkazu;
    $('z-ne').onclick = otevri;
    $('z-ano').onclick = () => { id = nova; pis(id); otevri(); };
  } else {
    if (zOdkazu) { id = zOdkazu; pis(id); }
    if (id) otevri(); else ukaz('f-adresa', 'Vlož adresu, na které deník normálně otevíráš.');
  }
})();
