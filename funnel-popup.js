(function () {
  const modal = document.getElementById('funnel-modal');
  if (!modal) return;

  const iframe = modal.querySelector('.funnel-modal__iframe');
  const closeButton = modal.querySelector('.funnel-modal__close');
  const focusableSelector = [
    'a[href]',
    'button:not([disabled])',
    'iframe',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
  ].join(',');

  let lastFocused = null;

  function openFunnel(event) {
    if (event) event.preventDefault();
    lastFocused = document.activeElement;

    if (iframe && !iframe.src) {
      iframe.src = iframe.dataset.src;
    }

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('funnel-modal-open');

    window.setTimeout(() => {
      if (closeButton) closeButton.focus();
    }, 60);
  }

  function closeFunnel() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('funnel-modal-open');

    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  function trapFocus(event) {
    if (event.key !== 'Tab' || !modal.classList.contains('is-open')) return;

    const focusable = [...modal.querySelectorAll(focusableSelector)]
      .filter(el => el.offsetParent !== null);

    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
      return;
    }

    if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  document.querySelectorAll('[data-funnel-open], a[href="#forms"], a[href="#forms-m"]').forEach(trigger => {
    trigger.addEventListener('click', openFunnel);
  });

  modal.querySelectorAll('[data-funnel-close]').forEach(trigger => {
    trigger.addEventListener('click', closeFunnel);
  });

  document.addEventListener('keydown', event => {
    if (!modal.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeFunnel();
    trapFocus(event);
  });
})();
