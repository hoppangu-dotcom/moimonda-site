/* 접속한 기기를 알아보고 PC 화면과 모바일 화면 중 맞는 쪽으로 보냅니다.
   ?view=pc 또는 ?view=m 을 붙이면 이번 방문 동안은 그 화면으로 고정합니다. */
(function () {
  var q = new URLSearchParams(location.search);
  var v = q.get('view');
  try {
    if (v === 'pc' || v === 'm') sessionStorage.setItem('moimView', v);
    v = sessionStorage.getItem('moimView');
  } catch (e) {}
  var phone = /iPhone|iPod|Android.*Mobile|Windows Phone|Mobi/i.test(navigator.userAgent);
  var narrow = Math.min(window.innerWidth || 9999, (screen && screen.width) || 9999) < 768;
  var isMobile = v ? v === 'm' : (phone || narrow);
  var pairs = { 'Main.dc.html': 'PcHome.dc.html', 'Star.dc.html': 'PcStar.dc.html' };
  var file = location.pathname.split('/').pop() || 'index.html';
  var go = null;
  if (file === 'index.html') go = isMobile ? 'Main.dc.html' : 'PcHome.dc.html';
  else if (pairs[file] && !isMobile) go = pairs[file];
  else {
    for (var m in pairs) if (pairs[m] === file && isMobile) go = m;
  }
  if (go && go !== file) location.replace(go);
})();
