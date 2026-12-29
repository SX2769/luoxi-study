(function () {
  if (window.__luoxiStudy) return;
  window.__luoxiStudy = true;

  var badge = document.createElement('div');
  badge.style.cssText = 'position:fixed;right:8px;bottom:8px;z-index:2147483647;background:rgba(11,27,43,.82);color:#fff;font-size:12px;padding:4px 8px;border-radius:6px;pointer-events:none;';
  badge.textContent = '洛汐自动：待命';
  function mountBadge() {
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

  function tick() {
    mountBadge();
    var vs = collectVideos();
    var done = 0;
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
        done++;
      } catch (e) {}
    }
    badge.textContent = vs.length
      ? ('洛汐自动：视频 ' + vs.length + ' 个，已推到 93%')
      : '洛汐自动：待命';
  }

  setInterval(tick, 3000);
  tick();
})();
