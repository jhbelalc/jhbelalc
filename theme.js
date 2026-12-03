// Theme switcher: dark (default), light and high contrast.
// The initial theme is set by the inline script in index.html before first paint.
// Here we wire the radiogroup, persist the choice, follow system changes until the
// visitor picks a theme, and announce changes with a `themechange` event (game.js listens).
(function () {
  const KEY = 'theme';
  const THEMES = ['dark', 'light', 'contrast'];
  const root = document.documentElement;
  const mqContrast = matchMedia('(prefers-contrast: more)');
  const mqLight = matchMedia('(prefers-color-scheme: light)');
  const metaColor = document.querySelector('meta[name="theme-color"]');
  const buttons = Array.from(document.querySelectorAll('.theme-opt'));

  function stored() {
    try { const t = localStorage.getItem(KEY); return THEMES.includes(t) ? t : null; }
    catch (e) { return null; }
  }
  function systemTheme() {
    return mqContrast.matches ? 'contrast' : mqLight.matches ? 'light' : 'dark';
  }

  function apply(theme, persist) {
    root.dataset.theme = theme;
    if (persist) { try { localStorage.setItem(KEY, theme); } catch (e) {} }
    if (metaColor) metaColor.content = getComputedStyle(root).getPropertyValue('--bg').trim() || '#0a0e1a';
    buttons.forEach(b => {
      const on = b.dataset.themeChoice === theme;
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;              // roving tabindex for the radiogroup
    });
    window.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));
  }

  buttons.forEach((b, i) => {
    b.addEventListener('click', () => apply(b.dataset.themeChoice, true));
    b.addEventListener('keydown', e => {
      let j = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % buttons.length;
      if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   j = (i - 1 + buttons.length) % buttons.length;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End')  j = buttons.length - 1;
      if (j === null) return;
      e.preventDefault();
      e.stopPropagation();                  // don't move the avatar
      apply(buttons[j].dataset.themeChoice, true);
      buttons[j].focus();
    });
  });

  // Follow the OS setting only while the visitor hasn't chosen explicitly.
  const onSystemChange = () => { if (!stored()) apply(systemTheme(), false); };
  mqContrast.addEventListener('change', onSystemChange);
  mqLight.addEventListener('change', onSystemChange);

  apply(THEMES.includes(root.dataset.theme) ? root.dataset.theme : systemTheme(), false);
})();
