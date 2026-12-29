// BXYZ:..:eliot@bosmanxyz.xyz:..:.www.bosmanxyz.xyz
import { arMinskad } from '../karna/rorelse.js';
import { matTid } from '../karna/tokens.js';

function starta(el) {
  const linje = el.querySelector('.navigator__linje');
  const uppslag = Array.from(linje.children);
  const reglage = el.querySelector('.navigator__reglage');
  const lyssnare = new AbortController();
  const { signal } = lyssnare;
  let timer = 0;
  let mal = null;
  let senastHjul = -Infinity;

  function avbryt() {
    clearInterval(timer);
    linje.removeAttribute('data-rorelse');
    mal = null;
  }

  function bladdra(riktning) {
    const ursprung = linje.scrollLeft;
    const offset = uppslag[0].offsetLeft;
    const lagen = uppslag.map((blad) => blad.offsetLeft - offset);
    const narmast = lagen.reduce((bast, lage, i) => Math.abs(lage - ursprung) < Math.abs(lagen[bast] - ursprung) ? i : bast, 0);
    const vald = Math.max(0, Math.min(lagen.length - 1, (mal ?? narmast) + riktning));
    avbryt();
    const distans = lagen[vald] - ursprung;
    if (!distans) return;
    const takt = arMinskad() ? 0 : matTid('--tau');
    if (!takt) {
      linje.scrollLeft = lagen[vald];
      return;
    }
    const antal = Math.max(1, Math.round(matTid('--dur-4') / takt));
    let steg = 0;
    mal = vald;
    linje.dataset.rorelse = 'bladdra';
    timer = setInterval(() => {
      linje.scrollLeft = ursprung + distans * ++steg / antal;
      if (steg === antal) avbryt();
    }, takt);
  }

  linje.addEventListener('keydown', (handelse) => {
    if (handelse.target !== linje || !['ArrowLeft', 'ArrowRight'].includes(handelse.key)) return;
    handelse.preventDefault();
    bladdra(handelse.key === 'ArrowRight' ? 1 : -1);
  }, { signal });
  reglage.addEventListener('click', (handelse) => {
    const riktning = Number(handelse.target.closest('button')?.dataset.riktning);
    if (riktning) bladdra(riktning);
  }, { signal });
  linje.addEventListener('wheel', (handelse) => {
    if (Math.abs(handelse.deltaX) >= Math.abs(handelse.deltaY)) {
      avbryt();
      return;
    }
    handelse.preventDefault();
    const nyGest = handelse.timeStamp - senastHjul > 2 * matTid('--tau');
    senastHjul = handelse.timeStamp;
    if (nyGest && mal === null) bladdra(Math.sign(handelse.deltaY));
  }, { passive: false, signal });
  linje.addEventListener('pointerdown', avbryt, { signal });

  return () => {
    avbryt();
    lyssnare.abort();
  };
}

export default { namn: 'navigator', starta };
