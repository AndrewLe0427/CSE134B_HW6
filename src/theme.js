const storageKey = 'theme';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function readTheme()
{
    try
    {
        return localStorage.getItem(storageKey);
    }
    catch (error)
    {
        return null;
    }
}

function saveTheme(theme)
{
    try
    {
        localStorage.setItem(storageKey, theme);
    }
    catch (error)
    {
        console.warn('Theme preference could not be saved.');
    }
}

let currentTheme = readTheme() === 'dark' ? 'dark' : 'light';

function applyTheme(theme)
{
    currentTheme = theme;
    document.documentElement.dataset.theme = theme;
    const button = document.getElementById('theme-toggle');

    if (button)
    {
        button.textContent = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    }
}

function switchTheme(theme)
{
    saveTheme(theme);

    if (!document.startViewTransition || reducedMotion.matches)
    {
        applyTheme(theme);
        return;
    }

    document.startViewTransition(() => applyTheme(theme));
}

applyTheme(currentTheme);

document.addEventListener('DOMContentLoaded', () =>
{
    const nav = document.querySelector('nav');

    if (!nav)
    {
        return;
    }

    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'theme-toggle';
    
    nav.appendChild(button);
    applyTheme(currentTheme);
    button.addEventListener('click', () =>
    {
        switchTheme(currentTheme === 'dark' ? 'light' : 'dark');
    });
});