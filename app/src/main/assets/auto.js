(function () {
  if (window.__luoxiStudy) return;
  window.__luoxiStudy = true;

  var badge = document.createElement('div');
  badge.style.cssText = 'position:fixed;right:8px;bottom:8px;z-index:2147483647;background:rgba(11,27,43,.88);color:#fff;font-size:11px;padding:4px 8px;border-radius:6px;pointer-events:none;max-width:90%;line-height:1.4;';
  badge.textContent = '洛汐诊断：启动中';
  function mount() {
    if (document.body && !badge.parentNode) document.body.appendChild(badge);
  }

  function collectVideos() {
    var out = [];
    var list = document.querySelectorAll('video');
    for (var i = 0; i < list.length; i++) out.push(list[i]);
    var frames = document.querySelectorAll('iframe');
    for (var j = 0; j < frames.length; j++) {
      try {
        var d = frames[j].contentDocument;
        if (!d) continue;
        var fl = d.querySelectorAll('video');
        for (var k = 0; k < fl.length; k++) out.push(fl[k]);
      } catch (e) {}
    }
    return out;
  }

  function diag() {
    var vs = document.querySelectorAll('video').length;
    var frames = document.querySelectorAll('iframe');
    var ok = 0, fv = 0, srcs = [];
    for (var i = 0; i < frames.length; i++) {
      try {
        var d = frames[i].contentDocument;
        if (d) { ok++; fv += d.querySelectorAll('video').length; }
      } catch (e) {}
      var s = frames[i].getAttribute('src') || '';
      if (s && srcs.length < 2) {
        s = s.replace(/^https?:\/\//, '').replace(/\?.*$/, '');
        srcs.push(s.slice(0, 26));
      }
    }
    return 'v' + vs + ' f' + frames.length + ' ok' + ok + ' fv' + fv + (srcs.length ? ' ' + srcs.join(' ') : '');
  }

  function tick() {
    mount();
    var vs = collectVideos();
    for (var i = 0; i < vs.length; i++) {
      var v = vs[i];
      try {
        if (!v.duration || !isFinite(v.duration)) continue;
        var target = v.duration * 0.93;
        if (v.currentTime < target) v.currentTime = target;
        if (v.paused) {
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
        }
      } catch (e) {}
    }
    badge.textContent = '洛汐 ' + diag() + ' | 推到93%的 ' + vs.length + ' 个';
  }

  setInterval(tick, 3000);
  tick();
})();
