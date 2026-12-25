// ==UserScript==
// @name         Clean URLs
// @namespace    https://github.com/hamzabellouch/scripts
// @version      1.1.0
// @description  Automatically strips tracking parameters (UTM, fbclid, gclid, si, etc.) from page URLs, links, and copied URLs.
// @author       Hamza Bellouch
// @homepageURL  https://github.com/hamzabellouch/scripts
// @supportURL   https://github.com/hamzabellouch/scripts/issues
// @updateURL    https://raw.githubusercontent.com/hamzabellouch/scripts/main/Clean%20URLs/clean-urls.user.js
// @downloadURL  https://raw.githubusercontent.com/hamzabellouch/scripts/main/Clean%20URLs/clean-urls.user.js
// @match        *://*/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    // Known global tracking parameters to remove (lowercased for case-insensitive matching)
    const TRACKING_PARAMS = new Set([
        // Google / UTM
        'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
        'utm_id', 'utm_source_platform', 'utm_creative_format', 'utm_marketing_tactic',
        'gclid', 'gclsrc', 'dclid', 'gbraid', 'wbraid', '_ga', '_gl',
        // Meta / Facebook / Instagram
        'fbclid', 'fb_action_ids', 'fb_action_types', 'fb_source', 'fb_ref',
        'igshid', 'igsh',
        // Microsoft / Bing / Twitter / TikTok / LinkedIn
        'msclkid', 'twclid', 'ttclid', 'li_fat_id',
        // Email & Marketing
        'mc_cid', 'mc_eid', 'mkt_tok', '_hsenc', '_hsmi', 'hsctatracking',
        'oly_enc_id', 'oly_anon_id', 'vero_id', 'wickedid', 'yclid',
        'sc_campaign', 'sc_channel', 'sc_content', 'sc_medium', 'sc_outcome',
        // E-commerce tracking
        'pf_rd_r', 'pf_rd_p', 'pf_rd_m', 'pf_rd_s', 'pf_rd_t', 'pf_rd_i',
        'pd_rd_r', 'pd_rd_w', 'pd_rd_wg', 'spm', 'scm', 'algo_expid', 'algo_pvid'
    ]);

    // Host-scoped tracking parameters to avoid breaking legitimate params on unrelated sites
    const HOST_TRACKING_PARAMS = [
        { hosts: ['youtube.com', 'youtu.be'], params: new Set(['si', 'pp']) },
        { hosts: ['linkedin.com'], params: new Set(['trk', 'trkcampaign']) }
    ];

    // Parameters that indicate an auth/OAuth flow; skip cleaning those URLs (lowercased)
    const AUTH_PARAMS = new Set([
        'code', 'state', 'access_token', 'id_token', 'token', 'samlrequest', 'samlresponse'
    ]);

    function isHostMatch(hostname, domain) {
        const h = hostname.toLowerCase();
        return h === domain || h.endsWith(`.${domain}`);
    }

    function isTrackingParam(keyLower, hostname) {
        if (TRACKING_PARAMS.has(keyLower) || keyLower.startsWith('utm_')) {
            return true;
        }
        for (const entry of HOST_TRACKING_PARAMS) {
            if (entry.params.has(keyLower) && entry.hosts.some((d) => isHostMatch(hostname, d))) {
                return true;
            }
        }
        return false;
    }

    function decodeQueryKey(rawKey) {
        try {
            return decodeURIComponent(rawKey.replace(/\+/g, ' '));
        } catch {
            return rawKey;
        }
    }

    /**
     * Returns a cleaned URL string, or the original string if unchanged / invalid.
     * Preserves untouched query parameters verbatim without re-encoding them.
     */
    function cleanUrlString(rawUrl) {
        if (!rawUrl || typeof rawUrl !== 'string') return rawUrl;
        if (!/^https?:\/\//i.test(rawUrl)) return rawUrl;

        try {
            const url = new URL(rawUrl);
            if (!url.search || url.search === '?') return rawUrl;

            const qIndex = rawUrl.indexOf('?');
            if (qIndex === -1) return rawUrl;

            const hashIndex = rawUrl.indexOf('#', qIndex);
            const beforeQuery = rawUrl.slice(0, qIndex);
            const rawQuery = hashIndex === -1
                ? rawUrl.slice(qIndex + 1)
                : rawUrl.slice(qIndex + 1, hashIndex);
            const hashPart = hashIndex === -1 ? '' : rawUrl.slice(hashIndex);

            const pairs = rawQuery.split('&');
            const parsedKeys = pairs.map((pair) => {
                const eqIndex = pair.indexOf('=');
                const rawKey = eqIndex === -1 ? pair : pair.slice(0, eqIndex);
                return decodeQueryKey(rawKey).toLowerCase();
            });

            // Skip auth/OAuth callbacks to avoid breaking login flows
            for (const keyLower of parsedKeys) {
                if (AUTH_PARAMS.has(keyLower)) return rawUrl;
            }

            let modified = false;
            const keptPairs = [];
            for (let i = 0; i < pairs.length; i++) {
                if (parsedKeys[i] && isTrackingParam(parsedKeys[i], url.hostname)) {
                    modified = true;
                } else {
                    keptPairs.push(pairs[i]);
                }
            }

            if (!modified) return rawUrl;
            const newQuery = keptPairs.length > 0 ? `?${keptPairs.join('&')}` : '';
            return `${beforeQuery}${newQuery}${hashPart}`;
        } catch {
            return rawUrl;
        }
    }

    /**
     * Safely resolves and cleans a URL passed to History API (string or URL object).
     */
    function cleanHistoryUrlArg(url) {
        if (typeof url !== 'string' && !(url instanceof URL)) return null;
        try {
            const resolved = new URL(url.toString(), window.location.href).toString();
            return cleanUrlString(resolved);
        } catch {
            return null;
        }
    }

    /**
     * Cleans the current browser address bar URL without reloading the page.
     */
    function cleanCurrentLocation() {
        try {
            const current = window.location.href;
            const cleaned = cleanUrlString(current);
            if (cleaned !== current) {
                origReplaceState.call(window.history, window.history.state, '', cleaned);
            }
        } catch {
            // Ignore cross-origin or restricted history errors
        }
    }

    // Preserve original History API methods
    const origPushState = window.history.pushState;
    const origReplaceState = window.history.replaceState;

    // 1. Clean current URL immediately on load
    cleanCurrentLocation();

    // 2. Intercept SPA navigation (pushState / replaceState / popstate)
    window.history.pushState = function (state, title, url) {
        const cleaned = cleanHistoryUrlArg(url);
        if (cleaned !== null) {
            return origPushState.call(this, state, title, cleaned);
        }
        return origPushState.apply(this, arguments);
    };

    window.history.replaceState = function (state, title, url) {
        const cleaned = cleanHistoryUrlArg(url);
        if (cleaned !== null) {
            return origReplaceState.call(this, state, title, cleaned);
        }
        return origReplaceState.apply(this, arguments);
    };

    window.addEventListener('popstate', cleanCurrentLocation, { passive: true });

    // 3. Clean anchor links on interaction (hover, click, right-click, touch)
    function handleLinkInteraction(event) {
        const target = event.target;
        if (!target || typeof target.closest !== 'function') return;

        const anchor = target.closest('a[href]');
        if (!anchor) return;

        const href = anchor.href;
        const cleaned = cleanUrlString(href);
        if (cleaned !== href) {
            anchor.href = cleaned;
        }
    }

    ['mouseover', 'mousedown', 'touchstart', 'auxclick', 'contextmenu'].forEach((evt) => {
        document.addEventListener(evt, handleLinkInteraction, { capture: true, passive: true });
    });

    // 4. Clean URLs when copied to clipboard
    document.addEventListener('copy', (event) => {
        try {
            const selection = window.getSelection()?.toString().trim();
            if (!selection || /\s/.test(selection)) return;

            const cleaned = cleanUrlString(selection);
            if (cleaned !== selection && event.clipboardData) {
                event.clipboardData.setData('text/plain', cleaned);
                event.preventDefault();
            }
        } catch {
            // Fall back to default copy behavior
        }
    }, true);
})();
