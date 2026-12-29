(function () {
  if (window.__luoxiStudy) return;
  window.__luoxiStudy = true;
  window.__luoxiOff = false;
  var bootAt = Date.now();

  var badge = document.createElement('div');
  badge.style.cssText = 'position:fixed;right:8px;bottom:8px;z-index:2147483647;background:rgba(11,27,43,.88);color:#fff;font-size:11px;padding:4px 8px;border-radius:6px;pointer-events:none;max-width:90%;line-height:1.4;';
  badge.textContent = '洛汐：启动中';
  function mount() { if (document.body && !badge.parentNode) document.body.appendChild(badge); }

  function docsAll() {
    var out = [], seen = [];
    (function walk(doc, depth) {
      if (!doc || depth > 6 || seen.indexOf(doc) >= 0) return;
      seen.push(doc);
      out.push(doc);
      var frames = doc.querySelectorAll('iframe');
      for (var j = 0; j < frames.length; j++) {
        try { walk(frames[j].contentDocument, depth + 1); } catch (e) {}
      }
    })(document, 0);
    return out;
  }
  function collectVideos() {
    var out = [];
    var ds = docsAll();
    for (var i = 0; i < ds.length; i++) {
      var ls = ds[i].querySelectorAll('video');
      for (var k = 0; k < ls.length; k++) out.push(ls[k]);
    }
    return out;
  }
  function findNextButton() {
    var ds = docsAll();
    for (var i = 0; i < ds.length; i++) {
      var els = ds[i].querySelectorAll('a,button,div,span,li');
      for (var j = 0; j < els.length; j++) {
        var el = els[j];
        if (el.children.length > 0) continue;
        var t = (el.textContent || '').replace(/\s+/g, '');
        if (t === '下一节' || t === '下一章') return { el: el, label: t };
      }
    }
    return null;
  }

  window.__luoxiStudyOff = function () { window.__luoxiOff = true; badge.textContent = '洛汐自动：已关'; };
  window.__luoxiStudyOn = function () { window.__luoxiOff = false; };

  function tick() {
    mount();
    if (window.__luoxiOff) { badge.textContent = '洛汐自动：已关'; return; }
    var vs = collectVideos();
    var pending = 0, ended = 0;
    for (var i = 0; i < vs.length; i++) {
      var v = vs[i];
      try {
        if (!v.duration || !isFinite(v.duration)) { pending++; continue; }
        var target = v.duration * 0.93;
        if (v.currentTime < target) v.currentTime = target;
        if (!v.ended && v.currentTime < v.duration - 0.5) {
          if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
          pending++;
        } else {
          ended++;
        }
      } catch (e) {}
    }
    var msg = '洛汐：视频' + vs.length + '，完' + ended + '，等' + pending;
    var waited = Date.now() - bootAt;
    var ready = (vs.length > 0 && pending === 0) || (vs.length === 0 && waited > 8000);
    if (ready && !window.__luoxiNextTried && pending === 0 && waited > 4000) {
      var nb = findNextButton();
      if (nb) {
        window.__luoxiNextTried = true;
        badge.textContent = msg + '，点' + nb.label;
        setTimeout(function () { try { nb.el.click(); } catch (e) {} }, 1500);
        return;
      } else {
        msg += '，没找着下一节';
      }
    }
    badge.textContent = msg;
  }
  setInterval(tick, 3000);
  tick();
})();
