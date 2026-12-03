(() => {
  const form = document.querySelector('[data-local-subscribe]');
  if (!form) return;
  const button = form.querySelector('button');
  const status = form.querySelector('[data-subscribe-status]');
  button.disabled = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    const data = new FormData(form);
    button.disabled = true;
    status.textContent = 'Submitting…';
    try {
      const response = await fetch(form.action, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:data.get('email'),website:data.get('website')}),signal:AbortSignal.timeout(15000)});
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error('Signup not confirmed');
      form.reset();
      status.textContent = 'Thank you! Your email has been added to the local stories list.';
    } catch { status.textContent = 'Signup could not be confirmed. Please try again.'; }
    finally { button.disabled = false; }
  });
})();
