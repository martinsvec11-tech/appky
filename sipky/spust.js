/* Zobrazí šipky z Google Apps Script na celou obrazovku. Vychází z ../obal.js, navíc umí displej, zvuk a návrat internetu.
   Neobsahuje žádná data. Adresu appky si pamatuje jen zařízení, kde ji uživatel zadal. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), KLIC = 'obal-sipky';
  const ID = /^AKfyc[A-Za-z0-9_-]{30,120}$/; // nic jiného než Apps Script stránka neotevře
  const zAdresy = s => { const m = String(s).trim().match(/^https:\/\/script\.google\.com\/macros\/(?:u\/\d+\/)?s\/([A-Za-z0-9_-]+)\/exec(?:[?#].*)?$/), id = m ? m[1] : String(s).trim(); return ID.test(id) ? id : ''; };
  const cti = () => { try { return zAdresy(localStorage.getItem(KLIC) || ''); } catch (e) { return ''; } };
  const pis = id => { try { localStorage.setItem(KLIC, id); } catch (e) { /* jen do zavření */ } };
  const url = id => 'https://script.google.com/macros/s/' + id + '/exec';
  const jakoAppka = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
  // návod k instalaci se liší pro tablet s mobilem a pro počítač
  const mobil = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  document.querySelectorAll('[data-kde]').forEach(x => { x.hidden = x.dataset.kde !== (mobil ? 'mobil' : 'pc'); });
  let id = cti(), bezi = false, cas = 0, okno = null, chceInstal = !jakoAppka;
  try { if (sessionStorage.getItem(KLIC + '-bez')) chceInstal = false; } catch (e) { /* nevadí */ }

  function ukaz(co, text) {
    ['f-adresa', 'zmena', 'instal', 'pomoc'].forEach(x => { $(x).hidden = x !== co; });
    if (text) $('stav').textContent = text;
    $('kryt').hidden = false;
  }
  const hraj = () => { $('kryt').hidden = true; if (okno) okno.focus(); };
  function otevri() {
    clearTimeout(cas); bezi = false;
    $('p-primo').href = url(id);
    okno = document.createElement('iframe');
    okno.title = 'Šipky';
    // displej při hře nezhasíná a caller mluví; o celou obrazovku si appka říká sama, jen když není nainstalovaná
    okno.allow = 'autoplay *; screen-wake-lock *; clipboard-write *' + (jakoAppka ? '' : '; fullscreen *');
    okno.src = url(id);
    $('ram').replaceChildren(okno);
    ukaz(chceInstal ? 'instal' : '', 'Otevírám šipky…');
    if (!navigator.onLine) return ukaz('pomoc', 'Není internet. Jakmile naskočí, šipky se otevřou samy.');
    cas = setTimeout(() => { if (!bezi) ukaz('pomoc', 'Šipky se neotevřely. Zkontroluj internet a zkus to znovu.'); }, 25000);
  }
  addEventListener('online', () => { if (id && okno && !bezi) otevri(); });
  // šipky se ozvou, jakmile se uvnitř rozběhnou
  addEventListener('message', e => {
    if (!/^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/.test(e.origin) || !e.data) return;
    // je venku nová verze a hráč ťukl na Aktualizovat: šipky se načtou znovu
    if (e.data.sipky === 'znovu' && id) { otevri(); if (navigator.onLine) $('stav').textContent = 'Načítám novou verzi…'; return; }
    if (e.data.denik !== 'bezi') return;
    bezi = true; clearTimeout(cas);
    if (e.source) e.source.postMessage({ obal: 'sipky' }, e.origin); // ať appka ví, že ji tahle stránka umí načíst znovu
    if (chceInstal) ukaz('instal', 'Šipky fungují. Teď je nainstaluj, ať běží na celou obrazovku bez lišty.'); else hraj();
  });

  $('f-adresa').addEventListener('submit', e => {
    e.preventDefault();
    const n = zAdresy($('adresa').value);
    if (!n) { $('stav').textContent = 'Tohle není adresa šipek. Začíná https://script.google.com/ a končí /exec.'; return; }
    id = n; pis(id); otevri();
  });
  $('p-znovu').onclick = otevri;
  $('p-skryt').onclick = hraj;
  $('p-adresa').onclick = () => { $('adresa').value = ''; ukaz('f-adresa', 'Vlož novou adresu šipek.'); };
  $('i-dal').onclick = () => { chceInstal = false; try { sessionStorage.setItem(KLIC + '-bez', '1'); } catch (e) { /* nevadí */ } if (bezi) hraj(); else ukaz('', 'Otevírám šipky…'); };

  let nabidka = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); nabidka = e; $('i-btn').hidden = false; $('i-navod').hidden = true; });
  $('i-btn').onclick = async () => {
    if (!nabidka) return;
    const n = nabidka; nabidka = null; $('i-btn').hidden = true; $('i-navod').hidden = false;
    n.prompt(); await n.userChoice;
  };
  addEventListener('appinstalled', () => { ukaz('instal', 'Nainstalováno. Šipky teď otevírej z jejich ikony.'); $('i-btn').hidden = true; $('i-navod').hidden = true; });

  // odkaz s adresou: …/sipky/#a=<kód nasazení>. Část za # se nikam neposílá.
  const zOdkazu = zAdresy((location.hash.match(/^#a=(.+)$/) || [])[1] || '');
  if (location.hash) history.replaceState(null, '', location.pathname);
  if (zOdkazu && id && zOdkazu !== id) {
    ukaz('zmena', 'Tenhle odkaz chce změnit adresu tvých šipek. Souhlas jen tehdy, když jsi o to sám požádal.');
    $('z-ne').onclick = otevri;
    $('z-ano').onclick = () => { id = zOdkazu; pis(id); otevri(); };
  } else {
    if (zOdkazu) { id = zOdkazu; pis(id); }
    if (id) otevri(); else ukaz('f-adresa', 'Vlož adresu, na které šipky normálně otevíráš.');
  }
})();
