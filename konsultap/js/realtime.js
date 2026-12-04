const Live = (() => {
  const URL_ = (window.KONSULTAP_API || '') + '/api/queue/stream';
  let es = null, on = false, opened = false, h = {};
  function connect(handlers) {
    h = handlers || h;
    if (!('EventSource' in window)) { h.state && h.state(false, 'unsupported'); return; }
    es = new EventSource(URL_);
    es.onopen = () => { on = true; opened = true; h.state && h.state(true); };
    es.onerror = () => {
      on = false;
      if (es.readyState === 2) {
        es.close();
        if (!opened) { h.state && h.state(false, 'unsupported'); return; }
        h.state && h.state(false);
        setTimeout(() => connect(), 15000);
      } else { h.state && h.state(false); }
    };
    es.addEventListener('snapshot', e => { try { h.snapshot && h.snapshot(JSON.parse(e.data)); } catch {} });
    es.addEventListener('queue', e => { try { h.queue && h.queue(JSON.parse(e.data)); } catch {} });
  }
  return { connect, isLive: () => on };
})();
