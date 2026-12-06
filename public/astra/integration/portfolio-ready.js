// Include on the destination page. SPAs call AstraPortfolio.ready() after their first view mounts.
(() => {
  const script = document.currentScript;
  let origin;
  try { origin = new URL(script?.dataset.roomOrigin || document.referrer).origin; } catch { return; }
  let token, announced = false, sent = false;
  async function notify() {
    if (!announced || !token || sent || parent === window) return;
    const current = token;
    await document.fonts.ready;
    const visible = [...document.images].filter(image => {
      const rect = image.getBoundingClientRect();
      return rect.width && rect.height && rect.bottom >= 0 && rect.top < innerHeight;
    });
    await Promise.all(visible.map(image => image.decode().catch(() => {})));
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    if (current !== token) return;
    parent.postMessage({type: 'astra:portfolio-ready', nonce: current}, origin);
    sent = true;
  }
  addEventListener('message', event => {
    if (event.source !== parent || event.origin !== origin || event.data?.type !== 'astra:prepare') return;
    token = event.data.nonce; sent = false; notify();
  });
  window.AstraPortfolio = {...window.AstraPortfolio, ready() { announced = true; return notify(); }};
  if (script?.hasAttribute('data-static')) {
    if (document.readyState === 'complete') window.AstraPortfolio.ready();
    else addEventListener('load', () => window.AstraPortfolio.ready(), {once:true});
  }
})();
