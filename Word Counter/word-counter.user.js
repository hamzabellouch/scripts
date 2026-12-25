// ==UserScript==
// @name         Page Word & Character Counter
// @namespace    https://github.com/hamzabellouch/scripts
// @version      1.1.0
// @description  Displays a sleek bottom-right capsule showing the total word and character count of the current page (and selected text when highlighted).
// @author       Hamza Bellouch
// @homepageURL  https://github.com/hamzabellouch/scripts
// @supportURL   https://github.com/hamzabellouch/scripts/issues
// @updateURL    https://raw.githubusercontent.com/hamzabellouch/scripts/main/Word%20Counter/word-counter.user.js
// @downloadURL  https://raw.githubusercontent.com/hamzabellouch/scripts/main/Word%20Counter/word-counter.user.js
// @match        *://*/*
// @noframes
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    if (!document.body) return;

    let hostEl = null;
    let labelEl = null;
    let closeBtn = null;
    let isCollapsed = false;
    let updateTimer = null;
    let selectionTimer = null;

    /**
     * Counts words and real Unicode characters (code points) from a given text string.
     */
    function countText(text) {
        if (!text) return { words: 0, chars: 0 };
        const trimmed = text.trim();
        if (!trimmed) return { words: 0, chars: 0 };

        const words = trimmed.match(/\S+/g)?.length || 0;
        const chars = Array.from(trimmed).length;
        return { words, chars };
    }

    /**
     * Reads selected text from both normal document selections and text inputs/textareas.
     */
    function getSelectedText() {
        const active = document.activeElement;
        if (
            active &&
            (active.tagName === 'TEXTAREA' ||
                (active.tagName === 'INPUT' && /^(text|search|url|tel|email)$/i.test(active.type || 'text')))
        ) {
            if (
                typeof active.selectionStart === 'number' &&
                typeof active.selectionEnd === 'number' &&
                active.selectionEnd > active.selectionStart
            ) {
                return active.value.slice(active.selectionStart, active.selectionEnd);
            }
        }
        return window.getSelection()?.toString() || '';
    }

    /**
     * Creates the Shadow DOM bottom-right capsule.
     */
    function createCapsule() {
        if (hostEl) return;

        hostEl = document.createElement('div');
        hostEl.setAttribute('data-pwc-host', 'true');
        hostEl.style.cssText = 'position:fixed;bottom:16px;right:16px;z-index:2147483646;pointer-events:none;';

        const shadow = hostEl.attachShadow({ mode: 'closed' });
        const style = document.createElement('style');
        style.textContent = `
            .pwc-capsule {
                pointer-events: auto;
                display: inline-flex;
                align-items: center;
                gap: 8px;
                padding: 7px 13px;
                border-radius: 9999px;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
                font-size: 12px;
                font-weight: 500;
                line-height: 1;
                letter-spacing: 0.01em;
                color: #1f2937;
                background: rgba(255, 255, 255, 0.88);
                border: 1px solid rgba(0, 0, 0, 0.1);
                box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
                backdrop-filter: blur(10px);
                -webkit-backdrop-filter: blur(10px);
                user-select: none;
                transition: opacity 0.2s ease, transform 0.2s ease;
            }
            .pwc-capsule:hover {
                box-shadow: 0 6px 20px rgba(0, 0, 0, 0.16);
            }
            .pwc-capsule.collapsed {
                padding: 7px 10px;
                cursor: pointer;
            }
            .pwc-dot {
                opacity: 0.45;
            }
            .pwc-badge {
                font-size: 10px;
                font-weight: 600;
                padding: 2px 6px;
                border-radius: 9999px;
                background: rgba(59, 130, 246, 0.14);
                color: #2563eb;
            }
            .pwc-close {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                width: 16px;
                height: 16px;
                margin-inline-start: 2px;
                padding: 0;
                border: none;
                border-radius: 50%;
                background: transparent;
                color: inherit;
                opacity: 0.5;
                font-size: 13px;
                line-height: 1;
                cursor: pointer;
                transition: opacity 0.15s ease, background 0.15s ease;
            }
            .pwc-close:hover {
                opacity: 1;
                background: rgba(0, 0, 0, 0.08);
            }
            @media (prefers-color-scheme: dark) {
                .pwc-capsule {
                    color: #f3f4f6;
                    background: rgba(24, 24, 27, 0.86);
                    border-color: rgba(255, 255, 255, 0.14);
                    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
                }
                .pwc-badge {
                    background: rgba(96, 165, 250, 0.2);
                    color: #93c5fd;
                }
                .pwc-close:hover {
                    background: rgba(255, 255, 255, 0.14);
                }
            }
        `;

        const capsule = document.createElement('div');
        capsule.className = 'pwc-capsule';

        labelEl = document.createElement('span');
        labelEl.className = 'pwc-label';

        closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'pwc-close';
        closeBtn.title = 'Minimize / Restore';
        closeBtn.setAttribute('aria-label', 'Minimize word counter');
        closeBtn.textContent = '×';

        function syncCollapsedAccessibility() {
            if (isCollapsed) {
                capsule.setAttribute('role', 'button');
                capsule.setAttribute('tabindex', '0');
                capsule.setAttribute('aria-label', 'Restore word counter');
            } else {
                capsule.removeAttribute('role');
                capsule.removeAttribute('tabindex');
                capsule.removeAttribute('aria-label');
            }
        }

        function setCollapsed(next) {
            isCollapsed = next;
            capsule.classList.toggle('collapsed', isCollapsed);
            closeBtn.style.display = isCollapsed ? 'none' : 'inline-flex';
            syncCollapsedAccessibility();
            updateDisplay();
        }

        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            setCollapsed(!isCollapsed);
        });

        capsule.addEventListener('click', () => {
            if (isCollapsed) {
                setCollapsed(false);
            }
        });

        capsule.addEventListener('keydown', (e) => {
            if (isCollapsed && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                setCollapsed(false);
            }
        });

        capsule.appendChild(labelEl);
        capsule.appendChild(closeBtn);
        shadow.appendChild(style);
        shadow.appendChild(capsule);
        document.documentElement.appendChild(hostEl);
    }

    /**
     * Renders capsule label using safe DOM APIs (compatible with Trusted Types CSP).
     */
    function renderLabel(words, chars, hasSelection) {
        const nodes = [];
        if (hasSelection) {
            const badge = document.createElement('span');
            badge.className = 'pwc-badge';
            badge.textContent = 'Sel';
            nodes.push(badge, document.createTextNode(' '));
        }
        nodes.push(document.createTextNode(`${words.toLocaleString()} words `));
        const dot = document.createElement('span');
        dot.className = 'pwc-dot';
        dot.textContent = '•';
        nodes.push(dot, document.createTextNode(` ${chars.toLocaleString()} chars`));
        labelEl.replaceChildren(...nodes);
    }

    /**
     * Updates the capsule text with either selection stats or full-page stats.
     */
    function updateDisplay() {
        createCapsule();
        if (!labelEl) return;

        if (isCollapsed) {
            labelEl.textContent = 'Aa';
            return;
        }

        const selection = getSelectedText();
        const hasSelection = selection.trim().length > 0;
        const sourceText = hasSelection ? selection : (document.body?.innerText || '');
        const { words, chars } = countText(sourceText);

        renderLabel(words, chars, hasSelection);
    }

    function schedulePageUpdate() {
        if (isCollapsed || document.hidden || getSelectedText().trim().length > 0) return;
        clearTimeout(updateTimer);
        updateTimer = setTimeout(updateDisplay, 1500);
    }

    // Initial render
    updateDisplay();

    // Update when text selection changes
    document.addEventListener('selectionchange', () => {
        if (isCollapsed) return;
        clearTimeout(selectionTimer);
        selectionTimer = setTimeout(updateDisplay, 120);
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && !isCollapsed) {
            schedulePageUpdate();
        }
    });

    // Update when dynamic content loads on the page
    const observer = new MutationObserver(() => {
        if (!isCollapsed && !document.hidden) {
            schedulePageUpdate();
        }
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
    });
})();
