// frontend/js/theme.js
document.addEventListener('DOMContentLoaded', () => {
    const btnToggleTheme = document.getElementById('btn-toggle-theme');
    const html = document.documentElement;

    const applyTheme = (theme) => {
        html.setAttribute('data-theme', theme);
        if (btnToggleTheme) {
            // Ícone: lua para dark, sol para light
            btnToggleTheme.textContent = theme === 'dark' ? '🌙' : '☀️';
        }
        localStorage.setItem('theme', theme);
    };

    const savedTheme = localStorage.getItem('theme');
    const initialTheme = savedTheme || 'dark'; // default: dark

    applyTheme(initialTheme);

    if (btnToggleTheme) {
        btnToggleTheme.addEventListener('click', () => {
            const current = html.getAttribute('data-theme') || 'dark';
            const next = current === 'dark' ? 'light' : 'dark';
            applyTheme(next);
        });
    }
});