(function () {
  if (window.__luoxiStudy) return;
  window.__luoxiStudy = true;

  var badge = document.createElement('div');
  badge.style.cssText = 'position:fixed;right:8px;bottom:8px;z-index:2147483647;background:rgba(11,27,43,.88);color:#fff;font-size:11px;padding:4px 8px;border-radius:6px;pointer-events:none;max-width:90%;line-height:1.4;';
  badge.textContent = '洛汐诊断：启动中';
  function mount() {
    if (document.body && !badge.parentNode) document.body.appendChild(badge);
  }

  function walkVideos(doc, out, depth, seen) {
    if (!doc || depth > 6 || seen.indexOf(doc) >= 0) return;
    seen.push(doc);
    var list = doc.querySelectorAll('video');
    for (var i = 0; i < list.length; i++) out.push(list[i]);
    var frames = doc.querySelectorAll('iframe');
    for (var j = 0; j < frames.length; j++) {
      try { walkVideos(frames[j].contentDocument, out, depth + 1, seen); } catch (e) {}
    }
  }

  function collectVideos() {
    var out = [];
    walkVideos(document, out, 0, []);
    return out;
  }

  function countFrames(doc, depth, seen) {
    if (!doc || depth > 6 || seen.indexOf(doc) >= 0) return { f: 0 };
    seen.push(doc);
    var frames = doc.querySelectorAll('iframe');
    var total = frames.length;
    for (var j = 0; j < frames.length; j++) {
      try {
        var d = frames[j].contentDocument;
        if (d) total += countFrames(d, depth + 1, seen).f;
      } catch (e) {}
    }
    return { f: total };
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
    badge.textContent = '洛汐 视频' + vs.length + ' | 层' + (countFrames(document, 0, []).f || 0) + ' | 推到93%的 ' + vs.length + ' 个';
  }

  setInterval(tick, 3000);
  tick();
})();
