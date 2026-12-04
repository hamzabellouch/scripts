// ==UserScript==
// @name         Clean URLs
// @namespace    https://github.com/hamzabellouch/scripts
// @version      1.0.0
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

    // Known tracking parameters to remove
    const TRACKING_PARAMS = new Set([
        // Google / UTM
        'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
        'utm_id', 'utm_source_platform', 'utm_creative_format', 'utm_marketing_tactic',
        'gclid', 'gclsrc', 'dclid', 'gbraid', 'wbraid', '_ga', '_gl',
        // Meta / Facebook / Instagram
        'fbclid', 'fb_action_ids', 'fb_action_types', 'fb_source', 'fb_ref',
        'igshid', 'igsh',
        // Microsoft / Bing / Twitter / TikTok / LinkedIn
        'msclkid', 'twclid', 'ttclid', 'li_fat_id', 'trk', 'trkCampaign',
        // YouTube share & tracking
        'si', 'pp',
        // Email & Marketing
        'mc_cid', 'mc_eid', 'mkt_tok', '_hsenc', '_hsmi', 'hsCtaTracking',
        'oly_enc_id', 'oly_anon_id', 'vero_id', 'wickedid', 'yclid',
        'sc_campaign', 'sc_channel', 'sc_content', 'sc_medium', 'sc_outcome',
        // E-commerce tracking
        'pf_rd_r', 'pf_rd_p', 'pf_rd_m', 'pf_rd_s', 'pf_rd_t', 'pf_rd_i',
        'pd_rd_r', 'pd_rd_w', 'pd_rd_wg', 'spm', 'scm', 'algo_expid', 'algo_pvid'
    ]);

    // Parameters that indicate an auth/OAuth flow; skip cleaning those URLs
    const AUTH_PARAMS = new Set([
        'code', 'state', 'access_token', 'id_token', 'token', 'SAMLRequest', 'SAMLResponse'
    ]);

    /**
     * Returns a cleaned URL string, or the original string if unchanged / invalid.
     */
    function cleanUrlString(rawUrl) {
        if (!rawUrl || typeof rawUrl !== 'string') return rawUrl;
        if (!/^https?:\/\//i.test(rawUrl)) return rawUrl;

        try {
            const url = new URL(rawUrl);
            if (!url.search) return rawUrl;

            // Skip auth/OAuth callbacks to avoid breaking login flows
            for (const key of url.searchParams.keys()) {
                if (AUTH_PARAMS.has(key)) return rawUrl;
            }

            let modified = false;
            for (const key of Array.from(url.searchParams.keys())) {
                if (TRACKING_PARAMS.has(key) || key.startsWith('utm_')) {
                    url.searchParams.delete(key);
                    modified = true;
                }
            }

            return modified ? url.toString() : rawUrl;
        } catch {
            return rawUrl;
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
        if (typeof url === 'string') {
            const resolved = new URL(url, window.location.href).toString();
            const cleaned = cleanUrlString(resolved);
            return origPushState.call(this, state, title, cleaned);
        }
        return origPushState.apply(this, arguments);
    };

    window.history.replaceState = function (state, title, url) {
        if (typeof url === 'string') {
            const resolved = new URL(url, window.location.href).toString();
            const cleaned = cleanUrlString(resolved);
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
