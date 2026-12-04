// ==UserScript==
// @name         Password Reveal & Allow Paste
// @namespace    https://github.com/hamzabellouch/scripts
// @version      1.0.0
// @description  Adds a clean reveal toggle button to password fields and unblocks paste/copy/cut restrictions on input fields.
// @author       Hamza Bellouch
// @homepageURL  https://github.com/hamzabellouch/scripts
// @supportURL   https://github.com/hamzabellouch/scripts/issues
// @updateURL    https://raw.githubusercontent.com/hamzabellouch/scripts/main/Password%20Reveal/password-reveal-allow-paste.user.js
// @downloadURL  https://raw.githubusercontent.com/hamzabellouch/scripts/main/Password%20Reveal/password-reveal-allow-paste.user.js
// @match        *://*/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    const managedPasswordInputs = new WeakSet();
    let activeInput = null;
    let hostEl = null;
    let toggleBtn = null;
    let isHoveringButton = false;
    let hideTimer = null;

    const EYE_OPEN_SVG = `
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
            <circle cx="12" cy="12" r="3"></circle>
        </svg>`;

    const EYE_CLOSED_SVG = `
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"></path>
            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path>
            <line x1="1" y1="1" x2="23" y2="23"></line>
        </svg>`;

    /**
     * Checks if an element is a password input (or one we temporarily revealed).
     */
    function isPasswordField(el) {
        if (!(el instanceof HTMLInputElement)) return false;
        return el.type === 'password' || managedPasswordInputs.has(el);
    }

    /**
     * Creates the Shadow DOM floating toggle button once.
     */
    function ensureToggleButton() {
        if (hostEl) return;

        hostEl = document.createElement('div');
        hostEl.setAttribute('data-prap-host', 'true');
        hostEl.style.cssText = 'position:fixed;top:0;left:0;z-index:2147483647;pointer-events:none;display:none;';

        const shadow = hostEl.attachShadow({ mode: 'closed' });
        const style = document.createElement('style');
        style.textContent = `
            button {
                pointer-events: auto;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                width: 26px;
                height: 26px;
                padding: 0;
                border: none;
                border-radius: 6px;
                background: rgba(128, 128, 128, 0.14);
                color: #555;
                cursor: pointer;
                backdrop-filter: blur(4px);
                transition: background 0.15s ease, color 0.15s ease, transform 0.1s ease;
            }
            button:hover {
                background: rgba(128, 128, 128, 0.28);
                color: #111;
            }
            button:active {
                transform: scale(0.94);
            }
            @media (prefers-color-scheme: dark) {
                button {
                    background: rgba(255, 255, 255, 0.14);
                    color: #ddd;
                }
                button:hover {
                    background: rgba(255, 255, 255, 0.26);
                    color: #fff;
                }
            }
        `;

        toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.title = 'Toggle password visibility (Alt+V)';
        toggleBtn.setAttribute('aria-label', 'Toggle password visibility');
        toggleBtn.innerHTML = EYE_OPEN_SVG;

        toggleBtn.addEventListener('mouseenter', () => {
            isHoveringButton = true;
            clearTimeout(hideTimer);
        });

        toggleBtn.addEventListener('mouseleave', () => {
            isHoveringButton = false;
            scheduleHide();
        });

        toggleBtn.addEventListener('mousedown', (e) => {
            // Keep focus on the input field when clicking the button
            e.preventDefault();
        });

        toggleBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (activeInput) {
                togglePasswordVisibility(activeInput);
            }
        });

        shadow.appendChild(style);
        shadow.appendChild(toggleBtn);
        document.documentElement.appendChild(hostEl);
    }

    /**
     * Toggles an input between 'password' and 'text'.
     */
    function togglePasswordVisibility(input) {
        managedPasswordInputs.add(input);
        const isHidden = input.type === 'password';
        input.type = isHidden ? 'text' : 'password';
        updateButtonIcon(input);
    }

    function updateButtonIcon(input) {
        if (!toggleBtn) return;
        const isHidden = input.type === 'password';
        toggleBtn.innerHTML = isHidden ? EYE_OPEN_SVG : EYE_CLOSED_SVG;
        toggleBtn.title = isHidden ? 'Show password (Alt+V)' : 'Hide password (Alt+V)';
    }

    /**
     * Positions the floating eye button inside the active input's trailing edge.
     */
    function positionButton(input) {
        if (!input || !input.isConnected) {
            hideButton();
            return;
        }

        const rect = input.getBoundingClientRect();
        if (rect.width < 40 || rect.height < 16) {
            hideButton();
            return;
        }

        ensureToggleButton();
        updateButtonIcon(input);

        const isRtl = getComputedStyle(input).direction === 'rtl';
        const btnSize = 26;
        const padding = 6;
        const top = rect.top + (rect.height - btnSize) / 2;
        const left = isRtl ? rect.left + padding : rect.right - btnSize - padding;

        hostEl.style.top = `${Math.round(top)}px`;
        hostEl.style.left = `${Math.round(left)}px`;
        hostEl.style.display = 'block';
    }

    function showButtonFor(input) {
        clearTimeout(hideTimer);
        activeInput = input;
        positionButton(input);
    }

    function hideButton() {
        if (hostEl) {
            hostEl.style.display = 'none';
        }
        activeInput = null;
    }

    function scheduleHide() {
        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => {
            if (!isHoveringButton && document.activeElement !== activeInput) {
                hideButton();
            }
        }, 150);
    }

    // 1. Show reveal button on focus or hover of password inputs
    document.addEventListener('focusin', (e) => {
        if (isPasswordField(e.target)) {
            managedPasswordInputs.add(e.target);
            showButtonFor(e.target);
        }
    }, true);

    document.addEventListener('focusout', (e) => {
        if (e.target === activeInput) {
            scheduleHide();
        }
    }, true);

    document.addEventListener('mouseover', (e) => {
        if (isPasswordField(e.target)) {
            managedPasswordInputs.add(e.target);
            showButtonFor(e.target);
        }
    }, true);

    document.addEventListener('mouseout', (e) => {
        if (e.target === activeInput) {
            scheduleHide();
        }
    }, true);

    // Reposition on scroll / resize
    window.addEventListener('scroll', () => {
        if (activeInput) positionButton(activeInput);
    }, { capture: true, passive: true });

    window.addEventListener('resize', () => {
        if (activeInput) positionButton(activeInput);
    }, { passive: true });

    // Revert revealed fields back to 'password' on form submit
    document.addEventListener('submit', (e) => {
        const form = e.target;
        if (!(form instanceof HTMLFormElement)) return;
        form.querySelectorAll('input').forEach((input) => {
            if (managedPasswordInputs.has(input) && input.type === 'text') {
                input.type = 'password';
            }
        });
    }, true);

    // Keyboard shortcut: Alt + V while focused in a password field
    document.addEventListener('keydown', (e) => {
        if (e.altKey && e.key.toLowerCase() === 'v' && isPasswordField(e.target)) {
            e.preventDefault();
            managedPasswordInputs.add(e.target);
            togglePasswordVisibility(e.target);
            positionButton(e.target);
        }
    }, true);

    // 2. Allow Paste / Copy / Cut on input fields
    ['paste', 'copy', 'cut'].forEach((evtName) => {
        window.addEventListener(evtName, (e) => {
            const target = e.target;
            if (!(target instanceof HTMLInputElement)) return;

            // Unblock paste/copy/cut on password fields or any input with inline blockers
            if (
                isPasswordField(target) ||
                target.hasAttribute(`on${evtName}`) ||
                target.type === 'email' ||
                target.type === 'text'
            ) {
                e.stopImmediatePropagation();
            }
        }, true);
    });

    // Remove inline onpaste/oncopy/oncut attributes on password inputs
    function stripInlineBlockers(root) {
        if (!root || typeof root.querySelectorAll !== 'function') return;
        root.querySelectorAll('input[type="password"], input[onpaste], input[oncopy], input[oncut]').forEach((el) => {
            el.removeAttribute('onpaste');
            el.removeAttribute('oncopy');
            el.removeAttribute('oncut');
        });
    }

    stripInlineBlockers(document);

    const observer = new MutationObserver((mutations) => {
        for (const m of mutations) {
            for (const node of m.addedNodes) {
                if (node.nodeType === Node.ELEMENT_NODE) {
                    stripInlineBlockers(node);
                }
            }
        }
    });

    if (document.body) {
        observer.observe(document.body, { childList: true, subtree: true });
    }
})();
