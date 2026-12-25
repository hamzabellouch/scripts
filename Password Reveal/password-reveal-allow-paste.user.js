// ==UserScript==
// @name         Password Reveal & Allow Paste
// @namespace    https://github.com/hamzabellouch/scripts
// @version      1.1.0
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

    // Track ONLY inputs that this script itself switched from 'password' to 'text'
    const revealedByUs = new WeakSet();
    let activeInput = null;
    let hostEl = null;
    let toggleBtn = null;
    let isHoveringButton = false;
    let hideTimer = null;

    const SVG_NS = 'http://www.w3.org/2000/svg';

    /**
     * Builds the eye icon SVG via DOM APIs (compatible with Trusted Types CSP).
     */
    function createEyeIcon(isHidden) {
        const svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('width', '16');
        svg.setAttribute('height', '16');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '2');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');

        if (isHidden) {
            const path = document.createElementNS(SVG_NS, 'path');
            path.setAttribute('d', 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z');
            const circle = document.createElementNS(SVG_NS, 'circle');
            circle.setAttribute('cx', '12');
            circle.setAttribute('cy', '12');
            circle.setAttribute('r', '3');
            svg.append(path, circle);
        } else {
            const p1 = document.createElementNS(SVG_NS, 'path');
            p1.setAttribute('d', 'M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94');
            const p2 = document.createElementNS(SVG_NS, 'path');
            p2.setAttribute('d', 'M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19');
            const line = document.createElementNS(SVG_NS, 'line');
            line.setAttribute('x1', '1');
            line.setAttribute('y1', '1');
            line.setAttribute('x2', '23');
            line.setAttribute('y2', '23');
            svg.append(p1, p2, line);
        }
        return svg;
    }

    /**
     * Checks if an element is a password input (or one revealed by this script).
     */
    function isPasswordField(el) {
        if (!(el instanceof HTMLInputElement)) return false;
        return el.type === 'password' || revealedByUs.has(el);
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
        toggleBtn.replaceChildren(createEyeIcon(true));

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
        const isHidden = input.type === 'password';
        if (isHidden) {
            input.type = 'text';
            revealedByUs.add(input);
        } else {
            input.type = 'password';
            revealedByUs.delete(input);
        }
        updateButtonIcon(input);
    }

    function updateButtonIcon(input) {
        if (!toggleBtn) return;
        const isHidden = input.type === 'password';
        toggleBtn.replaceChildren(createEyeIcon(isHidden));
        toggleBtn.title = isHidden ? 'Show password (Alt+V)' : 'Hide password (Alt+V)';
    }

    /**
     * Checks whether the input's center is visible inside the viewport and clipping ancestors.
     */
    function isInputVisibleInViewport(input, rect) {
        if (
            rect.bottom <= 0 ||
            rect.top >= window.innerHeight ||
            rect.right <= 0 ||
            rect.left >= window.innerWidth
        ) {
            return false;
        }

        const centerY = rect.top + rect.height / 2;
        const centerX = rect.left + rect.width / 2;
        let parent = input.parentElement;
        while (parent && parent !== document.documentElement) {
            const style = getComputedStyle(parent);
            const clipX = /(hidden|scroll|auto|clip)/.test(style.overflowX);
            const clipY = /(hidden|scroll|auto|clip)/.test(style.overflowY);
            if (clipX || clipY) {
                const pRect = parent.getBoundingClientRect();
                if (clipX && (centerX < pRect.left || centerX > pRect.right)) return false;
                if (clipY && (centerY < pRect.top || centerY > pRect.bottom)) return false;
            }
            parent = parent.parentElement;
        }
        return true;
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
        if (rect.width < 40 || rect.height < 16 || !isInputVisibleInViewport(input, rect)) {
            if (hostEl) hostEl.style.display = 'none';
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
            if (isHoveringButton) return;
            const focused = document.activeElement;
            if (focused && isPasswordField(focused)) {
                showButtonFor(focused);
            } else {
                hideButton();
            }
        }, 150);
    }

    // 1. Show reveal button on focus or hover of password inputs
    document.addEventListener('focusin', (e) => {
        if (isPasswordField(e.target)) {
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

    // Revert only fields WE revealed back to 'password' on form submit (including external form="id" inputs)
    document.addEventListener('submit', (e) => {
        const form = e.target;
        if (!(form instanceof HTMLFormElement)) return;
        for (const el of Array.from(form.elements)) {
            if (el instanceof HTMLInputElement && revealedByUs.has(el) && el.type === 'text') {
                el.type = 'password';
                revealedByUs.delete(el);
            }
        }
    }, true);

    // Keyboard shortcut: Alt + V (excluding Ctrl+Alt+V / AltGr+V) while focused in a password field
    document.addEventListener('keydown', (e) => {
        if (
            e.altKey &&
            !e.ctrlKey &&
            !e.metaKey &&
            e.key.toLowerCase() === 'v' &&
            isPasswordField(e.target)
        ) {
            e.preventDefault();
            togglePasswordVisibility(e.target);
            positionButton(e.target);
        }
    }, true);

    // 2. Allow Paste / Copy / Cut without breaking legitimate site handlers on text/email inputs
    ['paste', 'copy', 'cut'].forEach((evtName) => {
        window.addEventListener(evtName, (e) => {
            const target = e.target;
            if (!(target instanceof HTMLInputElement)) return;

            const isBlockedInline = target.hasAttribute(`on${evtName}`);
            if (isPasswordField(target) || isBlockedInline) {
                if (isBlockedInline) {
                    target.removeAttribute(`on${evtName}`);
                }
                // Neutralize preventDefault so site validators/state listeners still run
                // while guaranteeing browser clipboard action is never blocked.
                try {
                    Object.defineProperty(e, 'preventDefault', {
                        value: () => {},
                        configurable: true
                    });
                } catch {
                    e.stopImmediatePropagation();
                }
            }
        }, true);
    });

    const BLOCKER_SELECTOR = 'input[type="password"], input[onpaste], input[oncopy], input[oncut]';

    // Remove inline onpaste/oncopy/oncut attributes on an element and all matching descendants
    function stripInlineBlockers(root) {
        if (!root || (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE)) return;
        if (root.nodeType === Node.ELEMENT_NODE && root.matches(BLOCKER_SELECTOR)) {
            root.removeAttribute('onpaste');
            root.removeAttribute('oncopy');
            root.removeAttribute('oncut');
        }
        if (typeof root.querySelectorAll === 'function') {
            root.querySelectorAll(BLOCKER_SELECTOR).forEach((el) => {
                el.removeAttribute('onpaste');
                el.removeAttribute('oncopy');
                el.removeAttribute('oncut');
            });
        }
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

    observer.observe(document.documentElement, { childList: true, subtree: true });
})();
