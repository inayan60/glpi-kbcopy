/* KB Copy — GPL-3.0-or-later. Buttons stay outside the article/editor DOM. */
(() => {
    'use strict';
    if (window.glpiKbCopyLoaded) return;
    window.glpiKbCopyLoaded = true;
    const buttons = new Map();
    let frame = 0;

    async function copy(pre, button) {
        const text = (pre.querySelector('code') || pre).textContent;
        try {
            if (window.isSecureContext && navigator.clipboard) {
                await navigator.clipboard.writeText(text);
            } else {
                const field = document.createElement('textarea');
                field.value = text;
                field.style.cssText = 'position:fixed;opacity:0';
                document.body.append(field);
                field.select();
                try {
                    if (!document.execCommand('copy')) throw new Error('Copy rejected');
                } finally {
                    field.remove();
                    button.focus({ preventScroll: true });
                }
            }
            button.textContent = 'Copiado!';
        } catch {
            button.textContent = 'Falha ao copiar';
        }
        clearTimeout(button.resetTimer);
        button.resetTimer = setTimeout(() => { button.textContent = 'Copiar'; }, 1600);
    }

    function update() {
        frame = 0;
        const available = new Set();
        document.querySelectorAll('[data-glpi-kb-content]').forEach(host => {
            const editing = host.matches('[contenteditable="true"]')
                || !!host.querySelector('[contenteditable="true"]');
            if (host.classList.contains('kbcopy-reading') === editing) {
                host.classList.toggle('kbcopy-reading', !editing);
            }
            if (editing) return;
            host.querySelectorAll('pre').forEach(pre => {
                available.add(pre);
                if (!buttons.has(pre)) {
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.className = 'btn btn-sm btn-outline-secondary kbcopy-button';
                    button.textContent = 'Copiar';
                    button.setAttribute('aria-label', 'Copiar bloco de código');
                    button.setAttribute('aria-live', 'polite');
                    button.addEventListener('click', () => copy(pre, button));
                    document.body.append(button);
                    buttons.set(pre, button);
                }
            });
        });
        for (const [pre, button] of buttons) {
            if (!available.has(pre)) {
                clearTimeout(button.resetTimer);
                button.remove();
                buttons.delete(pre);
                continue;
            }
            const rect = pre.getBoundingClientRect();
            let top = Math.max(0, rect.top);
            let bottom = Math.min(innerHeight, rect.bottom);
            let left = Math.max(0, rect.left);
            let right = Math.min(innerWidth, rect.right);
            // Respect GLPI's nested scrolling panes and collapsed/hidden articles.
            for (let parent = pre.parentElement; parent; parent = parent.parentElement) {
                const style = getComputedStyle(parent);
                const box = parent.getBoundingClientRect();
                if (/(auto|scroll|hidden|clip)/.test(style.overflowY)) {
                    top = Math.max(top, box.top);
                    bottom = Math.min(bottom, box.bottom);
                }
                if (/(auto|scroll|hidden|clip)/.test(style.overflowX)) {
                    left = Math.max(left, box.left);
                    right = Math.min(right, box.right);
                }
            }
            button.hidden = pre.getClientRects().length === 0 || rect.top < top
                || rect.top + 36 > bottom || right - left < 100;
            button.style.top = `${rect.top + 5}px`;
            button.style.left = `${right - button.offsetWidth - 8}px`;
        }
    }

    function schedule() {
        if (!frame) frame = requestAnimationFrame(update);
    }
    function start() {
        new MutationObserver(schedule).observe(document.body, {
            subtree: true, childList: true,
            attributes: true, attributeFilter: ['contenteditable', 'class']
        });
        document.addEventListener('scroll', schedule, true);
        window.addEventListener('resize', schedule);
        document.addEventListener('load', schedule, true);
        if (window.ResizeObserver) new ResizeObserver(schedule).observe(document.body);
        schedule();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
    else start();
})();
