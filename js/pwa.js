/* Shared PWA lifecycle. This file is the sole owner of install-banner state. */
(function () {
  'use strict';
  var promptEvent = null, showTimer, dismissed = false, installed = false;
  function stored(store, key) { try { return window[store].getItem(key); } catch (_) { return null; } }
  function save(store, key, value) { try { window[store].setItem(key, value); } catch (_) {} }
  function standalone() { return navigator.standalone === true || !!window.matchMedia?.('(display-mode: standalone)').matches; }
  function suppressed() {
    return dismissed || installed || standalone() || stored('sessionStorage', 'mlj_banner_dismissed') === '1' || Number(stored('localStorage', 'mlj_install_dismissed_until')) > Date.now();
  }
  function hideBanner(remove) {
    clearTimeout(showTimer);
    var banner = document.getElementById('install-banner');
    if (!banner) return;
    banner.hidden = true;
    banner.classList.remove('show');
    banner.style.setProperty('display', 'none', 'important');
    if (remove) banner.remove();
  }
  window.dismissInstallBanner = function () {
    dismissed = true;
    hideBanner(true);
    save('localStorage', 'mlj_install_dismissed_until', String(Date.now() + 7 * 86400000));
    save('sessionStorage', 'mlj_banner_dismissed', '1');
  };
  function showBanner() {
    if (!promptEvent || suppressed()) return;
    var banner = document.getElementById('install-banner');
    if (!banner) return;
    banner.style.removeProperty('display');
    banner.hidden = false;
    banner.classList.add('show');
  }
  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    promptEvent = event;
    clearTimeout(showTimer);
    if (!suppressed()) showTimer = setTimeout(showBanner, 2500);
  });
  window.addEventListener('appinstalled', function () {
    installed = true;
    promptEvent = null;
    hideBanner(true);
    window.showToast?.('Mlijoan siap dipakai dari layar utama', 'success');
  });
  window.installApp = async function () {
    if (!promptEvent) {
      window.showToast?.(/iphone|ipad|ipod/i.test(navigator.userAgent) ? 'Pilih Bagikan, lalu Tambahkan ke Layar Utama' : 'Gunakan menu browser lalu pilih Instal aplikasi', 'default', 4500);
      return;
    }
    var pending = promptEvent;
    promptEvent = null;
    hideBanner(false);
    try {
      await pending.prompt();
      var choice = await pending.userChoice;
      if (choice.outcome !== 'accepted') window.dismissInstallBanner();
    } catch (_) {
      window.dismissInstallBanner();
      window.showToast?.('Gunakan menu browser untuk memasang aplikasi', 'default');
    }
  };
  document.addEventListener('DOMContentLoaded', function () { hideBanner(false); });
  window.addEventListener('storage', function (event) { if (event.key === 'mlj_install_dismissed_until' && suppressed()) hideBanner(true); });
  if ('serviceWorker' in navigator) {
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (hadController && !document.getElementById('pwa-update-notice')) {
        var notice = document.createElement('aside');
        notice.id = 'pwa-update-notice'; notice.className = 'pwa-update-notice'; notice.setAttribute('role', 'status');
        var message = document.createElement('span'); message.textContent = 'Pembaruan Mlijoan sudah siap.';
        var button = document.createElement('button'); button.type = 'button'; button.textContent = 'Muat ulang';
        button.onclick = function () { window.location.reload(); };
        notice.append(message, button); document.body.append(notice);
      }
      hadController = true;
    });
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (registration) {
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
