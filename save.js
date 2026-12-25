/* Salvataggio separato dal gioco del cannone. Espone CC.save.data.{sound,music} usati da ../js/audio.js */
(function () {
  const CC = (window.CC = window.CC || {});
  const KEY = 'captaincandy.catch.v1';
  function sanitize(r) {
    r = r && typeof r === 'object' ? r : {};
    return {
      best: Number.isFinite(r.best) && r.best >= 0 ? Math.floor(r.best) : 0,
      plays: Number.isFinite(r.plays) && r.plays >= 0 ? Math.floor(r.plays) : 0,
      sound: r.sound !== false, music: r.music !== false,
      lang: r.lang === 'it' || r.lang === 'en' ? r.lang : null,
    };
  }
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  CC.save = {
    data: sanitize(raw),
    store() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) {} },
  };
})();
