// BXYZ:..:eliot@bosmanxyz.xyz:..:.www.bosmanxyz.xyz
const ZOOM = 13;

function ritaKarta(karta) {
  const kartstod = window.L;
  if (!kartstod || !karta.hidden) return;
  const plats = [Number(karta.dataset.latitud), Number(karta.dataset.longitud)];
  karta.hidden = false;
  const vy = kartstod.map(karta, { scrollWheelZoom: false, zoomAnimation: false, fadeAnimation: false, inertia: false });
  kartstod.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(vy);
  kartstod.circleMarker(plats, { className: 'atlas__marke' }).addTo(vy);
  vy.setView(plats, ZOOM, { animate: false });
  new ResizeObserver(() => vy.invalidateSize({ animate: false })).observe(karta);
}

for (const karta of document.querySelectorAll('.atlas__karta')) {
  const post = karta.closest('details');
  if (post.open) ritaKarta(karta);
  post.addEventListener('toggle', () => { if (post.open) ritaKarta(karta); });
}
