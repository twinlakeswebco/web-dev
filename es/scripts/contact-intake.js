(() => {
  'use strict';
  const ENDPOINT = 'https://twinlakes-intake.caseykeown.workers.dev';
  const SITEKEY = '0x4AAAAAAFZYGSB2FG1PLBlM';
  const MAX_FILES = 10, MAX_BYTES = 15 * 1024 * 1024, STORAGE_KEY = 'twinLakesIntakeV2';
  const FIELDS = ['name', 'email', 'phone', 'business', 'business_description', 'primary_purpose', 'target_audience', 'primary_action', 'pages_needed', 'priority_offering', 'special_features', 'content_status', 'brand_assets', 'inspiration_sites', 'owns_domain', 'existing_web_presence', 'public_contact_info', 'timeline', 'budget', 'reference_links'];
  // El servicio de solicitudes responde en inglés; aquí se traducen sus mensajes.
  const SERVER_ERRORS = {
    "Unauthorized.": "No autorizado.",
    "The storage service is busy. Please retry.": "El servicio de almacenamiento está ocupado. Inténtalo de nuevo.",
    "This request was already started with different answers or pictures. Please restore the original selection or start a new request.": "Esta solicitud ya se inició con otras respuestas o imágenes. Vuelve a poner las originales o empieza una nueva solicitud.",
    "Some pictures have not finished uploading. Please retry.": "Algunas imágenes no han terminado de subirse. Inténtalo de nuevo.",
    "Your inquiry and pictures are saved. Email delivery is awaiting confirmation; please email casey@twinlakesweb.com if needed.": "Tu solicitud y tus imágenes están guardadas. El envío del correo está pendiente de confirmación; si lo necesitas, escríbeme a casey@twinlakesweb.com.",
    "Your inquiry is saved. Email notifications are temporarily unavailable. Please email casey@twinlakesweb.com.": "Tu solicitud está guardada. Los avisos por correo no están disponibles por el momento. Escríbeme a casey@twinlakesweb.com.",
    "Your request could not be confirmed. Please retry with the same pictures.": "No se pudo confirmar tu solicitud. Inténtalo de nuevo con las mismas imágenes.",
    "Origin not allowed.": "Origen no permitido.",
    "Method not allowed.": "Método no permitido.",
    "Intake service is not configured yet. Please email casey@twinlakesweb.com.": "El servicio de solicitudes aún no está configurado. Escríbeme a casey@twinlakesweb.com.",
    "Invalid submission ID.": "El identificador de la solicitud no es válido.",
    "Please complete all required fields.": "Completa todos los campos obligatorios.",
    "Please provide a valid email address.": "Escribe un correo electrónico válido.",
    "Attach no more than 10 pictures.": "No agregues más de 10 imágenes.",
    "Each picture must be a supported image up to 15 MB.": "Cada imagen debe tener un formato compatible y pesar hasta 15 MB.",
    "Please wait a minute before trying again.": "Espera un minuto antes de intentarlo de nuevo.",
    "Not found.": "No se encontró.",
    "Invalid picture index.": "El número de imagen no es válido.",
    "Please wait a minute before retrying the upload.": "Espera un minuto antes de volver a subir la imagen.",
    "The picture does not match the selected file. Please select a valid image.": "La imagen no coincide con el archivo seleccionado. Elige una imagen válida.",
    "The request could not be confirmed. Your progress is saved; please retry.": "No se pudo confirmar la solicitud. Tu avance está guardado; inténtalo de nuevo.",
    "The upload exceeds the size limit.": "El archivo supera el límite de tamaño.",
    "The storage service is temporarily unavailable. Please retry.": "El servicio de almacenamiento no está disponible por el momento. Inténtalo de nuevo.",
    "Your progress is saved. Please retry.": "Tu avance está guardado. Inténtalo de nuevo.",
    "Please complete the Cloudflare human verification.": "Completa la verificación de Cloudflare.",
    "Human verification is temporarily unavailable. Please retry.": "La verificación no está disponible por el momento. Inténtalo de nuevo.",
    "Human verification expired or failed. Please verify again.": "La verificación venció o falló. Hazla de nuevo."
  };
  const byId = id => document.getElementById(id);
  const form = byId('lead-form');
  if (!form) return;
  const steps = [...form.querySelectorAll('.form-step')];
  const submit = byId('submit-btn'), photos = byId('photos'), startOver = byId('start-over-btn');
  const selected = [];
  let step = 1, busy = false, widgetId = null, challengeToken = '', session = readSession();
  function status(type, title, message) {
    byId('status-banner').className = 'status-banner visible ' + type;
    byId('status-title').textContent = title;
    byId('status-message').textContent = message;
  }
  function showStep(value) {
    step = Math.max(1, Math.min(steps.length, value));
    steps.forEach((item, index) => item.classList.toggle('active', index === step - 1));
    form.querySelectorAll('.wizard-step-label').forEach((label, index) => {
      label.classList.toggle('active', index === step - 1);
      if (index === step - 1) label.setAttribute('aria-current', 'step');
      else label.removeAttribute('aria-current');
    });
    byId('progress-fill').style.width = (step / steps.length * 100) + '%';
    steps[step - 1].querySelector('.step-heading').focus({ preventScroll: true });
    document.querySelector('.wizard-panel').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    if (step === 3) loadTurnstile();
  }
  function validate(section) {
    const invalid = section.querySelector(':invalid');
    if (!invalid) return true;
    showStep(Number(invalid.closest('.form-step').dataset.step));
    invalid.reportValidity();
    return false;
  }
  form.querySelectorAll('.next-step').forEach(button => button.addEventListener('click', () => { if (validate(steps[step - 1])) showStep(step + 1); }));
  form.querySelectorAll('.prev-step').forEach(button => button.addEventListener('click', () => showStep(step - 1)));
  function loadTurnstile() {
    if (byId('turnstile-api')) return;
    window.onIntakeTurnstileReady = () => {
      widgetId = window.turnstile.render('#turnstile-widget', {
        sitekey: SITEKEY, language: 'es', action: 'contact', theme: 'light', size: 'flexible',
        callback: token => { challengeToken = token; },
        'expired-callback': () => { challengeToken = ''; },
        'error-callback': () => {
          challengeToken = '';
          status('error', 'VERIFICACIÓN NO DISPONIBLE', 'No se pudo cargar la verificación de Cloudflare. Inténtalo de nuevo o escríbeme a casey@twinlakesweb.com.');
        },
      });
    };
    const script = document.createElement('script');
    script.id = 'turnstile-api';
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onIntakeTurnstileReady&render=explicit';
    script.async = true;
    script.defer = true;
    script.onerror = () => {
      script.remove();
      status('error', 'VERIFICACIÓN NO DISPONIBLE', 'Revisa tu conexión o permite challenges.cloudflare.com y luego regresa a este paso.');
    };
    document.head.appendChild(script);
  }
  function resetChallenge() {
    challengeToken = '';
    if (widgetId !== null) window.turnstile?.reset(widgetId);
  }
  function imageType(file) {
    return ({ jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', heic: 'image/heic', heif: 'image/heif' })[file.name.split('.').pop().toLowerCase()] || '';
  }
  photos.addEventListener('change', () => {
    if (busy) return;
    const errors = [];
    for (const file of photos.files) {
      if (!imageType(file)) errors.push(file.name + ': elige una imagen JPG, PNG, WebP, GIF, HEIC o HEIF.');
      else if (!file.size || file.size > MAX_BYTES) errors.push(file.name + ': cada imagen debe pesar entre 1 byte y 15 MB.');
      else if (selected.some(item => item.name === file.name && item.size === file.size && item.lastModified === file.lastModified)) continue;
      else if (selected.length === MAX_FILES) errors.push('Puedes agregar hasta 10 imágenes. Quita una antes de agregar otra.');
      else selected.push(file);
    }
    photos.value = '';
    byId('photo-error').textContent = [...new Set(errors)].join(' ');
    renderFiles();
  });
  function renderFiles() {
    const list = byId('photo-list');
    list.replaceChildren();
    selected.forEach((file, index) => {
      const item = document.createElement('li'), text = document.createElement('span'), remove = document.createElement('button');
      text.textContent = file.name + ' (' + (file.size / 1024 / 1024).toFixed(1) + ' MB)';
      remove.type = 'button';
      remove.textContent = 'Quitar';
      remove.disabled = busy;
      remove.setAttribute('aria-label', 'Quitar ' + file.name);
      remove.addEventListener('click', () => { if (!busy) { selected.splice(index, 1); renderFiles(); } });
      item.append(text, remove);
      list.appendChild(item);
    });
    byId('photo-count').textContent = selected.length + ' de 10 imágenes seleccionadas';
  }
  function readSession() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
      return saved?.id && Date.now() - saved.startedAt < 24 * 60 * 60 * 1000 ? saved : null;
    } catch { return null; }
  }
  function saveSession() {
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session)); } catch { /* In-page retries still work. */ }
  }
  startOver.addEventListener('click', () => {
    if (busy) return;
    session = null;
    try { sessionStorage.removeItem(STORAGE_KEY); } catch { /* Storage may be disabled. */ }
    startOver.hidden = true;
    submit.disabled = false;
    submit.textContent = 'Enviar mi solicitud';
    status('success', 'NUEVA SOLICITUD', 'Puedes cambiar tus respuestas y elegir imágenes para una nueva solicitud.');
    resetChallenge();
  });
  if (session) {
    startOver.hidden = false;
    if (session.completed) {
      submit.disabled = true;
      submit.textContent = 'Solicitud recibida';
      status('success', 'SOLICITUD RECIBIDA', 'Ya recibí tu solicitud. Te responderé por correo en un día hábil.');
    } else status('error', 'SOLICITUD SIN TERMINAR', 'Tu avance está guardado. Vuelve a escribir las mismas respuestas y elige las mismas imágenes para continuar, o empieza una nueva solicitud.');
  }
  async function sha256(value) {
    const hash = await crypto.subtle.digest('SHA-256', typeof value === 'string' ? new TextEncoder().encode(value) : value);
    return [...new Uint8Array(hash)].map(byte => byte.toString(16).padStart(2, '0')).join('');
  }
  async function request(path, body, token, index) {
    const headers = {};
    if (token) headers.Authorization = 'Bearer ' + token;
    if (index !== undefined) headers['X-Photo-Index'] = String(index);
    if (!(body instanceof File)) headers['Content-Type'] = 'application/json';
    const response = await fetch(ENDPOINT + path, {
      method: 'POST', headers, body: body instanceof File ? body : JSON.stringify(body), signal: AbortSignal.timeout(120000),
    });
    const result = await response.json();
    if (!response.ok || result.success !== true) throw new Error(SERVER_ERRORS[result.error] || 'No se pudo confirmar tu solicitud. Inténtalo de nuevo.');
    return result;
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || session?.completed || !validate(form)) return;
    if (byId('company_website').value.trim()) { status('success', 'SOLICITUD RECIBIDA', 'Gracias. Ya recibí tu solicitud.'); return; }
    if (!challengeToken) {
      showStep(3);
      status('error', 'SE REQUIERE VERIFICACIÓN', 'Completa la verificación de Cloudflare antes de enviar tu solicitud.');
      return;
    }
    busy = true;
    const controls = [...form.querySelectorAll('input, textarea, select, button')];
    const disabledBefore = controls.map(control => control.disabled), formData = new FormData(form);
    controls.forEach(control => { control.disabled = true; });
    renderFiles();
    submit.textContent = 'Preparando imágenes...';
    try {
      const fields = Object.fromEntries(FIELDS.map(key => [key, String(formData.get(key) || '').trim()]));
      // Marca la solicitud como hecha en español: aparece en el asunto del correo.
      if (!fields.business.startsWith('[ES]')) fields.business = '[ES] ' + fields.business;
      const files = [];
      for (let index = 0; index < selected.length; index++) {
        status('success', 'PREPARANDO IMÁGENES', 'Revisando la imagen ' + (index + 1) + ' de ' + selected.length + '. Mantén abierta esta página.');
        const file = selected[index];
        files.push({ name: file.name, type: imageType(file), size: file.size, sha256: await sha256(await file.arrayBuffer()) });
      }
      const fingerprint = await sha256(JSON.stringify({ fields, files }));
      if (session && session.fingerprint !== fingerprint) throw new Error('Esta solicitud sin terminar tiene otras respuestas o imágenes. Vuelve a poner las originales o elige Empezar una nueva solicitud.');
      session ||= { id: crypto.randomUUID(), startedAt: Date.now(), fingerprint, completed: false };
      saveSession();
      submit.textContent = 'Enviando solicitud...';
      const result = await request('/start', { submissionId: session.id, fields, files, turnstileToken: challengeToken, company_website: '' });
      if (!result.completed) {
        for (let index = 0; index < selected.length; index++) {
          submit.textContent = 'Subiendo ' + (index + 1) + ' de ' + selected.length + '...';
          status('success', 'SUBIENDO IMÁGENES', 'Imagen ' + (index + 1) + ' de ' + selected.length + '. Mantén abierta esta página.');
          await request('/photo', selected[index], result.token, index);
        }
        submit.textContent = 'Terminando...';
        const completed = await request('/complete', {}, result.token);
        if (!completed.completed) throw new Error('Tu solicitud está guardada, pero no ha terminado. Inténtalo de nuevo.');
      }
      session.completed = true;
      saveSession();
      form.reset();
      selected.length = 0;
      status('success', 'SOLICITUD RECIBIDA', 'Ya recibí tu solicitud y tus imágenes. Te responderé por correo en un día hábil.');
      submit.textContent = 'Solicitud recibida';
      window.dispatchEvent(new CustomEvent('twinlakes:inquiry-submitted', { detail: { form: 'detailed' } }));
    } catch (error) {
      status('error', 'SOLICITUD NO CONFIRMADA', error.message === 'Failed to fetch' || error.name === 'TimeoutError' ? 'Se interrumpió tu conexión. Mantén abierta esta página, haz la verificación de nuevo e inténtalo otra vez para continuar con la misma solicitud.' : error.message);
      submit.textContent = 'Reintentar mi solicitud';
    } finally {
      busy = false;
      controls.forEach((control, index) => { control.disabled = disabledBefore[index]; });
      submit.disabled = session?.completed === true;
      startOver.hidden = !session;
      renderFiles();
      resetChallenge();
    }
  });
  form.querySelector('[data-intake-gate]').disabled = false;
  document.querySelector('[data-intake-fallback]').hidden = true;
})();
