(() => {
  "use strict";
  if (location.origin !== "https://huhangithub.github.io" || window.__hanVisits) return;
  const endpoint = document.currentScript.dataset.endpoint;
  if (!endpoint) return;
  window.__hanVisits = true;
  const originHost = url => {
    try { return new URL(url).hostname; } catch { return ""; }
  };
  function record(kind, target = "", restored = false) {
    const body = JSON.stringify({
      event: crypto.randomUUID(), kind, path: location.pathname,
      source: restored ? location.hostname : originHost(document.referrer), target
    });
    const send = () => fetch(endpoint, {
      method: "POST", body, keepalive: true, credentials: "omit",
      referrerPolicy: "no-referrer", cache: "no-store"
    }).then(r => { if (!r.ok) throw Error("Not recorded"); });
    send().catch(() => setTimeout(() => send().catch(() => {}), 1600));
  }
  const start = () => {
    record("view");
    addEventListener("pageshow", e => { if (e.persisted) record("view", "", true); });
    function click(e) {
      if (!e.isTrusted || (e.type === "auxclick" && e.button !== 1)) return;
      const a = e.target.closest?.("a[href]");
      if (!a || !/^https?:$/.test(a.protocol)) return;
      if (a.origin !== location.origin) record("out", a.hostname);
      else if (/\.pdf$/i.test(a.pathname)) record("pdf", a.pathname);
    }
    document.addEventListener("click", click, true);
    document.addEventListener("auxclick", click, true);
  };
  if (document.prerendering) document.addEventListener("prerenderingchange", start, {once:true});
  else start();
})();
