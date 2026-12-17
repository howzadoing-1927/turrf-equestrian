// The frame is same-origin, short-lived and owns the studio's document selectors.
const session = parent.studioSession;
const $ = selector => document.querySelector(selector);
async function start() {
  if (!session || session.frame.contentWindow !== window) return;
  const {coat, name, back} = session;
  $('#return').onclick = back;
  $('#coat').textContent = `${name} · ${coat}`;
  if (session.piece === 0) {
    const {initStudio} = await import('./generated/studio.js');
    const dialog = $('#detail');
    $('.close').onclick = () => dialog.close();
    $('#studio-view').hidden = false;
    initStudio(dialog, html => {
      $('#dialog-content').innerHTML = html;
      if (!dialog.open) dialog.showModal();
    }, session);
  } else {
    const {renderVeil} = await import('./generated/veil.js');
    $('#veil-view').hidden = false;
    renderVeil($('#veil-view'), session);
  }
  const preview = session.piece === 0 ? $('#horse-pad') : $('.veil-preview canvas');
  if (preview.hasAttribute('aria-busy')) {
    await new Promise(resolve => {
      const observer = new MutationObserver(() => {
        if (!preview.hasAttribute('aria-busy') || preview.hidden) {
          observer.disconnect();
          resolve();
        }
      });
      observer.observe(preview, {attributes:true});
    });
  }
  session.ready();
}
start().catch(error => {
  console.error(error);
  session?.failed();
});
