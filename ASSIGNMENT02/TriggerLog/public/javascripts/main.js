// Theme toggle functionality
(function() {
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');
  let currentTheme = localStorage.getItem('theme') || 'light';
  
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    if (themeIcon) {
      themeIcon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    }
  }
  
  applyTheme(currentTheme);
  
  if (themeToggle) {
    themeToggle.addEventListener('click', function() {
      const newTheme = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(newTheme);
    });
  }
})();

function showConfirm(button) {
  const container = button.closest('.mt-auto');
  const initialGroup = container.querySelector('.action-initial');
  const confirmGroup = container.querySelector('.action-confirm');
  
  initialGroup.classList.add('d-none');
  confirmGroup.classList.remove('d-none');
}

function hideConfirm(button) {
  const container = button.closest('.mt-auto');
  const initialGroup = container.querySelector('.action-initial');
  const confirmGroup = container.querySelector('.action-confirm');
  
  confirmGroup.classList.add('d-none');
  initialGroup.classList.remove('d-none');
}
