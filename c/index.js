document.querySelectorAll('[data-copy]').forEach((button) => {
  button.addEventListener('click', async () => {
    const value = button.getAttribute('data-copy');
    const status = document.querySelector('.copy-status');
    try {
      await navigator.clipboard.writeText(value);
      status.textContent = 'Скопировано: ' + value;
    } catch (e) {
      status.textContent = 'Скопируйте вручную: ' + value;
    }
  });
});
