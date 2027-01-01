// Short contact form. Uses the same intake service as the full questionnaire.
// The same file serves both languages; keep the two copies identical.
(() => {
  'use strict';
  const ENDPOINT = 'https://twinlakes-intake.caseykeown.workers.dev';
  const SITEKEY = '0x4AAAAAAFZYGSB2FG1PLBlM';
  const STORAGE_KEY = 'twinLakesQuickInquiryV2';
  const FIELDS = ['name', 'email', 'phone', 'business', 'business_description', 'primary_purpose', 'target_audience', 'primary_action', 'pages_needed', 'priority_offering', 'special_features', 'content_status', 'brand_assets', 'inspiration_sites', 'owns_domain', 'existing_web_presence', 'public_contact_info', 'timeline', 'budget', 'reference_links'];
  const spanish = document.documentElement.lang === 'es';
  const TEXT = spanish ? {
    send: 'Enviar mi solicitud', sending: 'Enviando...', sent: 'Solicitud recibida', retry: 'Intentar de nuevo',
    okTitle: 'SOLICITUD RECIBIDA', ok: 'Ya recibí tu solicitud. Te responderé por correo en un día hábil.',
    verifyTitle: 'FALTA LA VERIFICACIÓN', verify: 'Completa la verificación de Cloudflare y vuelve a enviar.',
    downTitle: 'VERIFICACIÓN NO DISPONIBLE', down: 'No se pudo cargar la verificación. Revisa tu conexión o escríbeme a casey@twinlakesweb.com.',
    failTitle: 'NO SE CONFIRMÓ TU SOLICITUD', fail: 'Inténtalo de nuevo en un momento. Si no funciona, escríbeme a casey@twinlakesweb.com.',
  } : {
    send: 'Send my request', sending: 'Sending...', sent: 'Request received', retry: 'Try again',
    okTitle: 'REQUEST RECEIVED', ok: 'I have your request and will reply by email within one business day.',
    verifyTitle: 'VERIFICATION REQUIRED', verify: 'Complete the Cloudflare verification, then send again.',
    downTitle: 'VERIFICATION UNAVAILABLE', down: 'The verification could not load. Check your connection or email casey@twinlakesweb.com.',
    failTitle: 'REQUEST NOT CONFIRMED', fail: 'Please try again in a moment. If it still does not go through, email casey@twinlakesweb.com.',
  };
  const byId = id => document.getElementById(id);
  const form = byId('quick-form');
  if (!form) return;
  const submit = byId('submit-btn'), select = byId('package');
  let busy = false, done = false, widgetId = null, challengeToken = '';

  const status = (type, title, message) => {
    byId('status-banner').className = 'status-banner visible ' + type;
    byId('status-title').textContent = title;
    byId('status-message').textContent = message;
  };

  // Carry the chosen package into the form.
  const choose = id => {
    const option = [...select.options].find(item => item.dataset.package === id);
    if (option) select.value = option.value;
  };
  document.querySelectorAll('a[data-package]').forEach(link => link.addEventListener('click', () => choose(link.dataset.package)));
  const params = new URLSearchParams(location.search);
  choose(params.get('package'));
  const languageSelect = byId('site-language');
  const languageLabels = { en: 'English', es: 'Spanish', both: 'English and Spanish' };
  if (Object.hasOwn(languageLabels, params.get('site-language'))) languageSelect.value = params.get('site-language');
  try { sessionStorage.removeItem('twinLakesQuickInquiryV1'); } catch { /* Storage may be disabled. */ }

  function loadTurnstile() {
    if (byId('turnstile-api')) return;
    window.onQuickTurnstileReady = () => {
      widgetId = window.turnstile.render('#turnstile-widget', {
        sitekey: SITEKEY, action: 'contact', theme: 'light', size: 'flexible', language: spanish ? 'es' : 'en',
        callback: token => { challengeToken = token; },
        'expired-callback': () => { challengeToken = ''; },
        'error-callback': () => { challengeToken = ''; status('error', TEXT.downTitle, TEXT.down); },
      });
    };
    const script = document.createElement('script');
    script.id = 'turnstile-api';
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onQuickTurnstileReady&render=explicit';
    script.async = true;
    script.onerror = () => { script.remove(); status('error', TEXT.downTitle, TEXT.down); };
    document.head.appendChild(script);
  }
  form.addEventListener('focusin', loadTurnstile, { once: true });

  async function post(path, body, token) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = 'Bearer ' + token;
    const response = await fetch(ENDPOINT + path, { method: 'POST', headers, body: JSON.stringify(body), signal: AbortSignal.timeout(120000) });
    const result = await response.json();
    if (!response.ok || result.success !== true) throw new Error('Inquiry not confirmed');
    return result;
  }

  // Reuse the same ID when the same answers are retried, so a retry never sends two emails.
  function submissionId(key) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
      if (saved?.key === key) return saved.id;
    } catch { /* Start a new one. */ }
    const id = crypto.randomUUID();
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ id, key })); } catch { /* Storage may be disabled. */ }
    return id;
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || done) return;
    const invalid = form.querySelector(':invalid');
    if (invalid) { invalid.reportValidity(); return; }
    if (byId('company_website').value.trim()) { status('success', TEXT.okTitle, TEXT.ok); return; }
    loadTurnstile();
    if (!challengeToken) { status('error', TEXT.verifyTitle, TEXT.verify); return; }
    const value = id => byId(id).value.trim();
    const pack = select.value || 'Not sure yet';
    const fields = Object.fromEntries(FIELDS.map(key => [key, '']));
    Object.assign(fields, {
      name: value('name'),
      email: value('email'),
      // The [ES] tag reaches the email subject, which includes the business name.
      business: (spanish ? '[ES] ' : '') + value('business'),
      business_description: value('project'),
      primary_purpose: 'Quick inquiry from the ' + (spanish ? 'SPANISH site. Reply in writing, in Spanish.' : 'English site.') + ' Package: ' + pack + '. Website language: ' + (languageLabels[languageSelect.value] || 'Not sure yet'),
      primary_action: 'Not asked on the quick form',
      budget: value('budget'),
    });
    busy = true;
    submit.disabled = true;
    submit.textContent = TEXT.sending;
    try {
      const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(fields)));
      const fingerprint = [...new Uint8Array(hash)].map(byte => byte.toString(16).padStart(2, '0')).join('');
      const result = await post('/start', { submissionId: submissionId(fingerprint), fields, files: [], turnstileToken: challengeToken, company_website: '' });
      if (!result.completed) {
        const finished = await post('/complete', {}, result.token);
        if (!finished.completed) throw new Error('Inquiry not finished');
      }
      done = true;
      try { sessionStorage.removeItem(STORAGE_KEY); } catch { /* Storage may be disabled. */ }
      window.dispatchEvent(new CustomEvent('twinlakes:inquiry-submitted', { detail: { form: 'quick', package: select.selectedOptions[0].dataset.package } }));
      form.reset();
      status('success', TEXT.okTitle, TEXT.ok);
      submit.textContent = TEXT.sent;
    } catch {
      status('error', TEXT.failTitle, TEXT.fail);
      submit.disabled = false;
      submit.textContent = TEXT.retry;
    } finally {
      busy = false;
      challengeToken = '';
      if (widgetId !== null && !done) window.turnstile?.reset(widgetId);
    }
  });
  form.querySelector('[data-intake-gate]').disabled = false;
  document.querySelector('[data-intake-fallback]').hidden = true;
})();
