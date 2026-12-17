(() => {
    const key = 'portfolio-theme';
    const root = document.documentElement;
    const system = matchMedia('(prefers-color-scheme: dark)');
    const siteDomain = 'fabianflow.de';
    const quizOrigin = 'https://medrum.github.io';
    const quizPath = '/love-language-test/';
    const themeParameter = 'theme';
    let memoryPreference = null;

    function onPortfolioDomain(hostname) {
        return hostname === siteDomain || hostname.endsWith('.' + siteDomain);
    }

    function validTheme(value) {
        return value === 'dark' || value === 'light' ? value : null;
    }

    function storedTheme() {
        if (onPortfolioDomain(location.hostname)) {
            const value = document.cookie.split('; ').find(cookie => cookie.startsWith(key + '='));
            if (value) {
                const preference = validTheme(value.slice(key.length + 1));
                if (preference) return preference;
            }
        }
        try {
            return validTheme(localStorage.getItem(key)) || memoryPreference;
        } catch {
            return memoryPreference;
        }
    }

    function rememberTheme(preference) {
        memoryPreference = preference;
        if (onPortfolioDomain(location.hostname)) {
            document.cookie = `${key}=${preference}; Domain=${siteDomain}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`;
        }
        try {
            localStorage.setItem(key, preference);
        } catch {
            // The chosen theme still applies for this page.
        }
    }

    function syncLink(link, preference) {
        const url = new URL(link.href, location.href);
        const toQuiz = url.origin === quizOrigin && url.pathname === quizPath && onPortfolioDomain(location.hostname);
        const toPortfolio = url.protocol === 'https:' && onPortfolioDomain(url.hostname) && location.origin === quizOrigin;
        if (!toQuiz && !toPortfolio) return;
        if (preference) url.searchParams.set(themeParameter, preference);
        else url.searchParams.delete(themeParameter);
        if (url.href !== link.href) link.href = url.href;
    }

    function applyTheme() {
        const preference = storedTheme();
        const theme = preference || (system.matches ? 'dark' : 'light');
        root.dataset.theme = theme;
        for (const button of document.querySelectorAll('button.theme-switch')) {
            button.setAttribute('aria-pressed', String(theme === 'dark'));
            button.title = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
        }
        for (const link of document.querySelectorAll('a[href]')) syncLink(link, preference);
    }

    const currentURL = new URL(location.href);
    const incomingTheme = validTheme(currentURL.searchParams.get(themeParameter));
    if (incomingTheme) {
        rememberTheme(incomingTheme);
        currentURL.searchParams.delete(themeParameter);
        history.replaceState(history.state, '', currentURL);
    } else if (onPortfolioDomain(location.hostname)) {
        const previousPreference = storedTheme();
        if (previousPreference) rememberTheme(previousPreference);
    }
    applyTheme();

    document.addEventListener('DOMContentLoaded', applyTheme, { once: true });
    window.addEventListener('pageshow', applyTheme);
    window.addEventListener('focus', applyTheme);
    window.addEventListener('storage', event => {
        if (event.key === key || event.key === null) applyTheme();
    });
    system.addEventListener('change', applyTheme);

    const syncActiveLink = event => {
        const link = event.target.closest('a[href]');
        if (link) syncLink(link, storedTheme());
    };
    document.addEventListener('pointerdown', syncActiveLink);
    document.addEventListener('focusin', syncActiveLink);
    document.addEventListener('click', event => {
        const button = event.target.closest('button.theme-switch');
        if (!button) return;
        rememberTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
        applyTheme();
    });
})();
