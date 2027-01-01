// Load the self-hosted viewer and GLB only after an explicit request.
const workspace = document.querySelector('[data-workspace]');

if (workspace) {
  const stage = workspace.querySelector('[data-workspace-stage]');
  const poster = workspace.querySelector('[data-workspace-poster]');
  const toggle = workspace.querySelector('[data-workspace-toggle]');
  const status = workspace.querySelector('[data-workspace-status]');
  let viewer;
  let timeout;

  const showStill = () => {
    clearTimeout(timeout);
    viewer?.remove();
    viewer = undefined;
    poster.hidden = false;
    toggle.disabled = false;
    toggle.setAttribute('aria-expanded', 'false');
    stage.removeAttribute('aria-busy');
    toggle.textContent = 'Ver en 3D';
  };

  const showError = () => {
    showStill();
    toggle.textContent = 'Volver a intentar en 3D';
    status.textContent = 'No se pudo cargar la vista 3D. Puedes intentarlo de nuevo o ver la imagen fija.';
  };

  toggle.hidden = false;
  toggle.addEventListener('click', async () => {
    if (viewer) {
      showStill();
      status.textContent = 'Un pequeño espacio de trabajo de Lagos Gemelos.';
      return;
    }

    toggle.disabled = true;
    toggle.textContent = 'Cargando 3D…';
    stage.setAttribute('aria-busy', 'true');
    status.textContent = 'Abriendo el espacio de trabajo. La imagen fija sigue visible mientras carga.';
    // Invalidate a late import if the connection times out.
    let expired = false;
    timeout = setTimeout(() => { expired = true; showError(); }, 20000);

    try {
      await import('/es/scripts/vendor/model-viewer-4.1.0.min.js');
      if (expired) return;
      viewer = document.createElement('model-viewer');
      const currentViewer = viewer;
      const attributes = {
        src: '/es/assets/models/twin-lakes-web-co.glb',
        alt: 'Espacio de trabajo interactivo en miniatura de Lagos Gemelos Web. Usa las flechas del teclado o arrastra para girar la vista.',
        'camera-controls': '',
        'camera-orbit': '25deg 75deg auto',
        'field-of-view': '30deg',
        'min-camera-orbit': 'auto 35deg auto',
        'max-camera-orbit': 'auto 90deg auto',
        'shadow-intensity': '1',
        exposure: '1.2',
        'disable-zoom': '',
        'disable-pan': '',
        'touch-action': 'pan-y',
        'interaction-prompt': 'none',
        'interpolation-decay': matchMedia('(prefers-reduced-motion: reduce)').matches ? '0' : '100',
      };
      for (const [name, value] of Object.entries(attributes)) viewer.setAttribute(name, value);
      // Keep the poster in front until the first model frame is ready.
      viewer.style.visibility = 'hidden';
      viewer.addEventListener('load', () => {
        if (viewer !== currentViewer) return;
        clearTimeout(timeout);
        viewer.style.visibility = '';
        poster.hidden = true;
        stage.removeAttribute('aria-busy');
        toggle.disabled = false;
        toggle.textContent = 'Cerrar vista 3D';
        toggle.setAttribute('aria-expanded', 'true');
        status.textContent = 'Arrastra a la izquierda o a la derecha para explorar. Usa las flechas del teclado cuando el modelo esté seleccionado.';
        viewer.focus();
      }, { once: true });
      viewer.addEventListener('error', () => {
        if (viewer === currentViewer) showError();
      }, { once: true });
      stage.append(viewer);
    } catch {
      if (!expired) showError();
    }
  });
}
