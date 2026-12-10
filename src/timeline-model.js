export function mountTimelineModel(viewer) {
  const root = viewer.closest('.sword-model');
  const fallback = viewer.parentElement.querySelector('.timeline-model-fallback');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const controls = root.querySelector('.sword-controls');
  const toggle = controls.querySelector('[data-sword-action="motion"]');
  let paused = motion.matches;
  let inView = false;
  let ready = false;
  let detail = false;
  let rotationGoal = null;
  const syncMotion = () => {
    const stopped = paused;
    viewer.toggleAttribute('auto-rotate', inView && !stopped && ready);
    root.dataset.motion = stopped || !inView ? 'paused' : 'running';
    toggle.setAttribute('aria-pressed', String(stopped));
    toggle.setAttribute('aria-label', stopped ? 'Tiếp tục chuyển động kiếm' : 'Dừng chuyển động kiếm');
    toggle.querySelector('path').setAttribute('d', stopped ? 'm9 5 10 7-10 7Z' : 'M9 6v12M15 6v12');
  };
  const loaded = () => {
    ready = true;
    fallback.hidden = true;
    root.dataset.ready = 'true';
    for (const button of controls.querySelectorAll('button')) button.disabled = false;
    syncMotion();
  };
  const failed = () => {
    ready = false;
    fallback.hidden = false;
    root.dataset.ready = 'false';
    root.querySelector('.sword-instruction').textContent = 'Ảnh thanh kiếm · Chưa tải được chế độ xoay';
    for (const button of controls.querySelectorAll('button')) button.disabled = true;
    syncMotion();
  };
  const pauseInteraction = () => { paused = true; rotationGoal = null; syncMotion(); };
  const handleControls = event => {
    const button = event.target.closest('button[data-sword-action]');
    if (!button || !ready) return;
    const action = button.dataset.swordAction;
    if (action === 'motion') { paused = !paused; syncMotion(); return; }
    paused = true;
    syncMotion();
    if (action === 'detail') {
      rotationGoal = null;
      detail = !detail;
      viewer.resetTurntableRotation();
      viewer.setAttribute('camera-target', detail ? 'auto 0.24m auto' : 'auto auto auto');
      viewer.setAttribute('camera-orbit', detail ? '0deg 82deg 60%' : '0deg 82deg 105%');
    } else if (action === 'reset') {
      rotationGoal = null;
      detail = false;
      viewer.resetTurntableRotation();
      viewer.setAttribute('camera-target', 'auto auto auto');
      viewer.setAttribute('camera-orbit', '0deg 82deg 105%');
    } else {
      const orbit = viewer.getCameraOrbit();
      rotationGoal = (rotationGoal ?? orbit.theta) + (action === 'left' ? -.45 : .45);
      viewer.setAttribute('camera-orbit', `${rotationGoal}rad ${orbit.phi}rad ${orbit.radius}m`);
    }
    const detailButton = controls.querySelector('[data-sword-action="detail"]');
    detailButton.setAttribute('aria-pressed', String(detail));
    detailButton.setAttribute('aria-label', detail ? 'Xem toàn bộ thanh kiếm' : 'Xem chi tiết chuôi kiếm');
  };
  for (const button of controls.querySelectorAll('button')) button.disabled = true;
  syncMotion();
  viewer.addEventListener('load', loaded);
  viewer.addEventListener('error', failed);
  viewer.addEventListener('pointerdown', pauseInteraction);
  viewer.addEventListener('keydown', pauseInteraction);
  controls.addEventListener('click', handleControls);
  const preferenceChanged = () => { paused = motion.matches; syncMotion(); };
  motion.addEventListener('change', preferenceChanged);
  let imported = false;
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncMotion();
    if (!inView || imported) return;
    imported = true;
    import('@google/model-viewer').catch(failed);
  }, { rootMargin: '200px' });
  observer.observe(viewer);
  return () => {
    observer.disconnect();
    viewer.removeEventListener('load', loaded);
    viewer.removeEventListener('error', failed);
    viewer.removeEventListener('pointerdown', pauseInteraction);
    viewer.removeEventListener('keydown', pauseInteraction);
    controls.removeEventListener('click', handleControls);
    motion.removeEventListener('change', preferenceChanged);
  };
}
