(function () {
  // =====================================================================
  // CONFIGURAÇÃO — substitua pela URL do webhook GHL
  // No GHL: Automações → Criar Automação → Gatilho: "Custom Webhook"
  // Copie a URL gerada e cole aqui:
  // =====================================================================
  const API_URL = '/api/contact';

  // ----- Phone mask: (11) 99999-9999 -----
  function maskPhone(v) {
    const d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length === 0)  return '';
    if (d.length <= 2)   return `(${d}`;
    if (d.length <= 6)   return `(${d.slice(0,2)}) ${d.slice(2)}`;
    if (d.length <= 10)  return `(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`;
    return `(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`;
  }

  document.querySelectorAll('input[name="phone"]').forEach(input => {
    input.addEventListener('input', () => {
      input.value = maskPhone(input.value);
    });
  });

  // ----- Select: cor cinza vira branca ao escolher -----
  document.querySelectorAll('.native-form select').forEach(sel => {
    const refresh = () => sel.classList.toggle('filled', sel.value !== '');
    sel.addEventListener('change', refresh);
    refresh();
  });

  // ----- Lógica de envio -----
  function attachSubmit(form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const data = Object.fromEntries(new FormData(form));
      const btn  = form.querySelector('button[type=submit]');

      // Validação básica dos campos obrigatórios
      const required = ['name', 'email', 'phone', 'company'];
      for (const field of required) {
        if (!(data[field] || '').trim()) {
          shakeField(form, field);
          return;
        }
      }

      // Prepara payload no formato GHL
      const parts     = data.name.trim().split(/\s+/);
      const firstName = parts[0];
      const lastName  = parts.slice(1).join(' ');
      const raw       = data.phone.replace(/\D/g, '');
      const phone     = raw.startsWith('55') ? `+${raw}` : `+55${raw}`;

      const payload = {
        firstName,
        lastName,
        email:       data.email.trim(),
        phone,
        companyName: (data.company || '').trim(),
        revenue:     data.revenue    || '',
        marketplace: data.marketplace || '',
      };

      // Estado de carregamento
      btn.disabled     = true;
      const origText   = btn.textContent;
      btn.textContent  = 'Enviando...';

      try {
        const res = await fetch(API_URL, {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify(payload)
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        showSuccess(form);
      } catch (_) {
        btn.disabled    = false;
        btn.textContent = origText;
        showError(form);
      }
    });
  }

  function showSuccess(form) {
    const card    = form.closest('.form-card, .m-form-card');
    const success = card && card.querySelector('.form-success');
    if (!success) return;
    form.style.display = 'none';
    success.classList.add('show');
  }

  function showError(form) {
    let el = form.querySelector('.form-error');
    if (!el) {
      el = document.createElement('p');
      el.className = 'form-error';
      form.appendChild(el);
    }
    el.textContent = 'Erro ao enviar. Tente novamente ou fale conosco pelo WhatsApp.';
  }

  function shakeField(form, name) {
    const input = form.querySelector(`[name="${name}"]`);
    if (!input) return;
    input.focus();
    input.classList.add('field-error');
    input.addEventListener('input', () => input.classList.remove('field-error'), { once: true });
  }

  document.querySelectorAll('.native-form').forEach(attachSubmit);
})();
