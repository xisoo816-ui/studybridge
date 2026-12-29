/* 방문 보고(텔레그램): 페이지 주소·유입 경로·무작위 방문자 번호만 보냅니다. 이름·연락처 같은 입력 내용은 보내지 않습니다. */
(function () {
  var EP = 'https://visit-report.xisoo816.workers.dev/e';
  if (window.__vr || navigator.webdriver || !/^https?:$/.test(location.protocol) || /^(localhost|127\.|\[::1\])|\.github\.io$/.test(location.hostname)) return;
  window.__vr = 1;
  function send(t) {
    try {
      var v = localStorage.getItem('vr_id');
      if (!v) { v = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); localStorage.setItem('vr_id', v); }
      if (!sessionStorage.getItem('vr_l')) { sessionStorage.setItem('vr_l', location.href); sessionStorage.setItem('vr_r', document.referrer || ''); }
      var b = JSON.stringify({ t: t, p: location.pathname, l: sessionStorage.getItem('vr_l'), r: sessionStorage.getItem('vr_r'), v: v });
      if (!(navigator.sendBeacon && navigator.sendBeacon(EP, b))) fetch(EP, { method: 'POST', body: b, keepalive: true, mode: 'no-cors' }).catch(function () {});
    } catch (e) {}
  }
  var first = false;
  try { first = !sessionStorage.getItem('vr_l'); } catch (e) {}
  send('pageview');
  if (!first && /\/thanks(\.html)?\/?$/.test(location.pathname)) send('form_submit_success');
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/^tel:/i.test(h)) send('tel_click');
    else if (/^sms:/i.test(h)) send('sms_click');
    else if (/kakao\.com/i.test(h)) send('kakao_click');
  }, true);
  // 신청서(Formspree). 홈·검정고시 페이지는 fetch로 보내므로 실제 접수 결과를 보고, 일반 전송 폼은 전송 순간을 기록한다.
  var FS = /^https:\/\/formspree\.io\//i;
  var of = window.fetch;
  if (of) window.fetch = function (u) {
    var p = of.apply(this, arguments);
    try {
      if (FS.test(String(u && u.url || u))) p.then(function (r) { send(r.ok ? 'form_submit_success' : 'form_submit_error'); }, function () { send('form_submit_error'); });
    } catch (e) {}
    return p;
  };
  window.addEventListener('submit', function (e) {
    var f = e.target;
    if (e.defaultPrevented || !f || !f.getAttribute) return; // 페이지가 직접 전송하는 폼은 위에서 센다
    if (FS.test(f.getAttribute('action') || '')) send('form_submit');
  });
  window.addEventListener('load', function () {
    try { if (typeof window.ChannelIO === 'function') window.ChannelIO('onShowMessenger', function () { send('chat_click'); }); } catch (e) {}
  });
})();
