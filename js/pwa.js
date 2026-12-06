/* Mlijoan PWA bootstrap — shared by storefront, auth, dashboard, and admin. */
(function () {
  'use strict';

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').then(function (registration) {
        registration.update().catch(function () {});
      }).catch(function (error) {
        console.warn('Service worker tidak dapat didaftarkan:', error);
      });
    });
  }

  var timer;
  function announceConnection(isOnline) {
    var status = document.getElementById('connection-status');
    if (!status) return;
    clearTimeout(timer);
    status.textContent = isOnline
      ? 'Koneksi kembali online'
      : 'Mode offline — katalog tersimpan tetap dapat dibuka';
    status.classList.toggle('online', isOnline);
    status.classList.add('show');
    if (isOnline) timer = setTimeout(function () { status.classList.remove('show'); }, 2600);
  }

  window.addEventListener('offline', function () { announceConnection(false); });
  window.addEventListener('online', function () { announceConnection(true); });
  if (!navigator.onLine) announceConnection(false);
})();
