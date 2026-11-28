(() => {
  const prose = document.querySelector('.prose');
  if (!prose) return;
  const tools = prose.querySelector('.reading-tools');
  const title = prose.querySelector('h1');
  if (title && tools) title.after(tools);

  // Preferences are optional: blocked storage must not affect the reading.
  const sizes = [16, 17, 18, 19, 20];
  let size = 1;
  try {
    const saved = Number(localStorage.getItem('aws-saa-reading-size'));
    if (sizes.includes(saved)) size = sizes.indexOf(saved);
  } catch { /* Storage is unavailable in some private browsing contexts. */ }
  const fontButtons = [...prose.querySelectorAll('[data-font-change]')];
  const updateSize = () => {
    document.documentElement.style.setProperty('--reading-size', `${sizes[size] / 16}rem`);
    fontButtons.forEach(button => {
      const step = Number(button.dataset.fontChange);
      button.disabled = size + step < 0 || size + step >= sizes.length;
    });
  };
  fontButtons.forEach(button => button.addEventListener('click', () => {
    size = Math.max(0, Math.min(sizes.length - 1, size + Number(button.dataset.fontChange)));
    updateSize();
    try { localStorage.setItem('aws-saa-reading-size', String(sizes[size])); } catch { /* Optional preference. */ }
  }));
  updateSize();
  if (tools) tools.hidden = false;

  const headings = [...prose.querySelectorAll('h2')];
  if (headings.length > 2) {
    const outline = document.createElement('details');
    outline.className = 'page-outline';
    const summary = document.createElement('summary');
    summary.textContent = 'En esta página';
    const list = document.createElement('ol');
    headings.forEach((heading, index) => {
      if (!heading.id) heading.id = `seccion-${index + 1}`;
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = `#${heading.id}`;
      link.textContent = heading.textContent;
      link.addEventListener('click', () => { outline.open = false; });
      item.append(link);
      list.append(item);
    });
    outline.append(summary, list);
    // Keep the introduction before its contents index.
    const firstParagraph = [...prose.children].find(node => node.tagName === 'P');
    (firstParagraph || tools || title)?.after(outline);
  }

  prose.querySelectorAll('table').forEach((table, index) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'table-scroll';
    const hint = document.createElement('p');
    hint.className = 'table-hint';
    hint.id = `table-hint-${index + 1}`;
    hint.textContent = '↔ Desliza la tabla para ver todas las columnas.';
    table.before(wrapper);
    wrapper.append(table);
    wrapper.after(hint);
    const updateOverflow = () => {
      const overflow = wrapper.scrollWidth > wrapper.clientWidth + 1;
      hint.classList.toggle('is-visible', overflow);
      if (overflow) {
        wrapper.tabIndex = 0;
        wrapper.setAttribute('role', 'region');
        wrapper.setAttribute('aria-label', `Tabla ${index + 1}, desplazamiento horizontal`);
        wrapper.setAttribute('aria-describedby', hint.id);
      } else {
        wrapper.removeAttribute('tabindex');
        wrapper.removeAttribute('role');
        wrapper.removeAttribute('aria-label');
        wrapper.removeAttribute('aria-describedby');
      }
    };
    if ('ResizeObserver' in window) new ResizeObserver(updateOverflow).observe(wrapper);
    else window.addEventListener('resize', updateOverflow);
    updateOverflow();
  });
})();
