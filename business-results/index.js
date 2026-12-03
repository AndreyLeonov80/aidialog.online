(() => {
  const menuButton = document.querySelector('.menu');
  const nav = document.querySelector('#nav');
  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const opened = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(opened));
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
    }));
  }

  const copyButton = document.querySelector('#copy-management');
  const copyText = document.querySelector('#management-text');
  const copyStatus = document.querySelector('.copy-status');
  if (copyButton && copyText) {
    copyButton.addEventListener('click', async () => {
      const value = copyText.innerText.trim();
      try {
        await navigator.clipboard.writeText(value);
        if (copyStatus) copyStatus.textContent = 'Текст скопирован.';
      } catch (error) {
        const area = document.createElement('textarea');
        area.value = value;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        try {
          document.execCommand('copy');
          if (copyStatus) copyStatus.textContent = 'Текст скопирован.';
        } catch (fallbackError) {
          if (copyStatus) copyStatus.textContent = 'Не удалось скопировать автоматически — выделите текст вручную.';
        }
        area.remove();
      }
    });
  }
})();
