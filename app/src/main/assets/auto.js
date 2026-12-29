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
  function depthOf(el) { var d = 0; while (el) { d++; el = el.parentElement; } return d; }
  function findNextButton() {
    var ds = docsAll();
    var best = null, bestDepth = -1;
    for (var i = 0; i < ds.length; i++) {
      var all = ds[i].querySelectorAll('a,button,div,span,li,em,strong,p');
      for (var j = 0; j < all.length; j++) {
        var el = all[j];
        var t = (el.textContent || '').replace(/\s+/g, '');
        if (t.indexOf('下一节') >= 0 && t.length <= 8) {
          var d = depthOf(el);
          if (d > bestDepth) { bestDepth = d; best = el; }
        }
      }
    }
    return best;
  }
  function scrollAllToBottom() {
    var ds = docsAll();
    for (var i = 0; i < ds.length; i++) {
      try {
        var d = ds[i];
        d.documentElement.scrollTop = d.documentElement.scrollHeight;
        if (d.body) d.body.scrollTop = d.body.scrollHeight;
      } catch (e) {}
    }
  }
  function tryPlay(v, msg) {
    if (!v.paused) return false;
    try {
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
    if (!v.dataset.lxClick) {
      v.dataset.lxClick = '1';
      setTimeout(function () {
        if (!v.paused) return;
        try { v.click(); } catch (e) {}
        try {
          var box = v.parentElement;
          for (var k = 0; k < 3 && box; k++) {
            var btn = box.querySelector('[class*="play"],[class*="Play"],[title*="播放"]');
            if (btn && btn !== v) { btn.click(); break; }
            box = box.parentElement;
          }
        } catch (e) {}
      }, 1200);
    }
    return true;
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
          if (v.paused) tryPlay(v);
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
      scrollAllToBottom();
      var nb = findNextButton();
      if (nb) {
        window.__luoxiNextTried = true;
        badge.textContent = msg + '，点下一节';
        setTimeout(function () {
          try { nb.scrollIntoView({ block: 'center' }); } catch (e) {}
          try { nb.click(); } catch (e) {}
          try {
            nb.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
            nb.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
            nb.dispatchEvent(new MouseEvent('click', { bubbles: true }));
          } catch (e) {}
        }, 1500);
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
