// Service worker registration with update prompt support

export function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').then((registration) => {
        // Check for updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New content available - show update prompt
              showUpdatePrompt(registration);
            }
          });
        });
      }).catch(() => {
        // Service worker registration failed - silently ignore
      });
    });
  }
}

function showUpdatePrompt(registration) {
  // Create update banner
  const banner = document.createElement('div');
  banner.style.cssText = `
    position: fixed; bottom: 80px; left: 50%; transform: translateX(-50%);
    z-index: 9999; background: rgba(18,18,42,0.98); backdrop-filter: blur(16px);
    border: 1px solid rgba(255,255,255,0.06); border-radius: 14px;
    padding: 12px 20px; box-shadow: 0 16px 48px rgba(0,0,0,0.6);
    display: flex; align-items: center; gap: 16px;
    font-family: 'Inter', -apple-system, sans-serif;
    animation: drop-in 0.3s ease-out;
  `;

  const text = document.createElement('span');
  text.textContent = 'A new version is available!';
  text.style.cssText = 'color: #F0F0F5; font-size: 13px; font-weight: 500;';

  const btn = document.createElement('button');
  btn.textContent = 'Update';
  btn.style.cssText = `
    padding: 8px 20px; border: none; border-radius: 100px;
    background: linear-gradient(135deg, #6C5CE7, #FD79A8);
    color: #fff; font-size: 12px; font-weight: 600;
    cursor: pointer; font-family: inherit;
  `;

  btn.addEventListener('click', () => {
    registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    banner.remove();
    window.location.reload();
  });

  banner.appendChild(text);
  banner.appendChild(btn);
  document.body.appendChild(banner);

  // Auto-remove after 30 seconds
  setTimeout(() => banner.remove(), 30000);
}

export function unregisterServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready.then((registration) => {
      registration.unregister();
    });
  }
}
