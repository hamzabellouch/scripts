// ==UserScript==
// @name         YouTube Dislike Return
// @namespace    https://github.com/hamzabellouch/scripts
// @version      1.0.0
// @description  Restores accurate live YouTube dislike counts, instant interactive toggle animations, and live polling.
// @author       Hamza Bellouch
// @homepageURL  https://github.com/hamzabellouch/scripts
// @supportURL   https://github.com/hamzabellouch/scripts/issues
// @updateURL    https://raw.githubusercontent.com/hamzabellouch/scripts/main/Youtube%20Dislike/youtube-dislike-return.user.js
// @downloadURL  https://raw.githubusercontent.com/hamzabellouch/scripts/main/Youtube%20Dislike/youtube-dislike-return.user.js
// @match        https://www.youtube.com/*
// @grant        GM_xmlhttpRequest
// @grant        GM_addStyle
// @connect      returnyoutubedislikeapi.com
// @run-at       document-start
// ==/UserScript==

(function () {
    'use strict';


    // 1. CSS Styles & Dynamic Animations

    const CSS_STYLES = `
        /* Dislike text container */
        .ryd-dislike-text {
            margin-inline-start: 6px;
            margin-inline-end: 4px;
            font-family: "Roboto", "Arial", sans-serif;
            font-size: 14px;
            line-height: 20px;
            font-weight: 500;
            color: inherit;
            white-space: nowrap;
            display: inline-flex;
            align-items: center;
            overflow: hidden;
            height: 20px;
            position: relative;
        }

        /* Animated inner number span */
        .ryd-dislike-inner {
            display: inline-block;
            will-change: transform, opacity;
        }

        @keyframes ryd-slide-up-in {
            0% {
                transform: translateY(100%);
                opacity: 0;
            }
            100% {
                transform: translateY(0);
                opacity: 1;
            }
        }

        @keyframes ryd-slide-down-in {
            0% {
                transform: translateY(-100%);
                opacity: 0;
            }
            100% {
                transform: translateY(0);
                opacity: 1;
            }
        }

        .ryd-anim-up {
            animation: ryd-slide-up-in 0.22s cubic-bezier(0.1, 0.9, 0.2, 1) forwards;
        }

        .ryd-anim-down {
            animation: ryd-slide-down-in 0.22s cubic-bezier(0.1, 0.9, 0.2, 1) forwards;
        }

        /* Fix pill container width & padding so numbers never overflow the curved boundary */
        ytd-segmented-like-dislike-button-renderer dislike-button-view-model button,
        segmented-like-dislike-button-view-model dislike-button-view-model button,
        #segmented-dislike-button button {
            width: auto !important;
            min-width: 0 !important;
            padding-inline-end: 14px !important;
            padding-inline-start: 6px !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
        }

        /* Allow parent segmented pill to grow dynamically with numbers */
        ytd-segmented-like-dislike-button-renderer,
        segmented-like-dislike-button-view-model,
        ytd-segmented-like-dislike-button-renderer like-button-view-model,
        ytd-segmented-like-dislike-button-renderer dislike-button-view-model,
        segmented-like-dislike-button-view-model like-button-view-model,
        segmented-like-dislike-button-view-model dislike-button-view-model {
            width: auto !important;
            min-width: auto !important;
            position: relative !important;
            overflow: visible !important;
        }

        /* Shorts layout adjustments */
        ytd-reel-video-renderer .ryd-dislike-text,
        ytd-shorts .ryd-dislike-text,
        ytd-reel-player-overlay-renderer .ryd-dislike-text {
            font-size: 12px;
            margin-inline-start: 0;
            margin-top: 4px;
        }
    `;

    try {
        if (typeof GM_addStyle === 'function') {
            GM_addStyle(CSS_STYLES);
        } else {
            const style = document.createElement('style');
            style.textContent = CSS_STYLES;
            (document.head || document.documentElement).appendChild(style);
        }
    } catch (e) {
        console.error('[RYD] Failed to inject custom styles:', e);
    }


    // 2. State & Live Tracking Management
    const MAX_CACHE_SIZE = 200;
    const CACHE_TTL_MS = 2 * 60 * 1000;
    const cache = new Map();
    let fetchingVideoId = null;
    let livePollInterval = null;
    let observerRafId = null;
    let navTimer = null;
    let lastHref = window.location.href;
    let navPending = false;

    function setCache(key, val) {
        if (cache.size >= MAX_CACHE_SIZE) {
            const firstKey = cache.keys().next().value;
            cache.delete(firstKey);
        }
        cache.set(key, { data: val, timestamp: Date.now() });
    }

    let videoStats = {
        id: null,
        baseLikes: 0,
        baseDislikes: 0,
        userVote: 0, // 0 = none, 1 = liked, -1 = disliked
        renderedDislikes: null,
        renderedLikes: null
    };

    // 3. Helper Functions

    function getVideoId() {
        try {
            const url = new URL(window.location.href);
            if (url.pathname === '/watch') {
                return url.searchParams.get('v');
            }
            if (url.pathname.startsWith('/shorts/')) {
                const parts = url.pathname.split('/');
                return parts[2] || null;
            }
            if (url.pathname.startsWith('/live/')) {
                const parts = url.pathname.split('/');
                return parts[2] || null;
            }
        } catch (e) {
            // Fallback for non-standard navigation states
        }
        return null;
    }

    function formatNumber(num) {
        if (num === null || num === undefined || isNaN(num)) return '0';
        num = Math.max(0, Math.round(num));
        if (num < 1000) return num.toString();
        if (num < 1000000) {
            const val = (num / 1000).toFixed(1);
            return (val.endsWith('.0') ? val.slice(0, -2) : val) + 'K';
        }
        if (num < 1000000000) {
            const val = (num / 1000000).toFixed(1);
            return (val.endsWith('.0') ? val.slice(0, -2) : val) + 'M';
        }
        const val = (num / 1000000000).toFixed(1);
        return (val.endsWith('.0') ? val.slice(0, -2) : val) + 'B';
    }

    function fetchDislikeData(videoId, bypassCache = false) {
        if (!videoId) return Promise.reject(new Error('Invalid video ID'));

        if (!bypassCache && cache.has(videoId)) {
            const cached = cache.get(videoId);
            if (Date.now() - cached.timestamp < CACHE_TTL_MS) {
                return Promise.resolve(cached.data);
            }
            cache.delete(videoId);
        }

        return new Promise((resolve, reject) => {
            const url = `https://returnyoutubedislikeapi.com/votes?videoId=${encodeURIComponent(videoId)}`;

            const handleSuccess = (responseText) => {
                try {
                    const data = JSON.parse(responseText);
                    setCache(videoId, data);
                    resolve(data);
                } catch (err) {
                    reject(err);
                }
            };

            if (typeof GM_xmlhttpRequest === 'function') {
                GM_xmlhttpRequest({
                    method: 'GET',
                    url: url,
                    timeout: 8000,
                    onload: (res) => {
                        if (res.status >= 200 && res.status < 300) {
                            handleSuccess(res.responseText);
                        } else {
                            reject(new Error(`API responded with status: ${res.status}`));
                        }
                    },
                    ontimeout: () => reject(new Error('API request timed out')),
                    onerror: (err) => reject(err),
                });
            } else {
                const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
                const timeoutId = controller ? setTimeout(() => controller.abort(), 8000) : null;

                fetch(url, controller ? { signal: controller.signal } : {})
                    .then((res) => {
                        if (!res.ok) throw new Error(`HTTP error ${res.status}`);
                        return res.json();
                    })
                    .then((data) => {
                        setCache(videoId, data);
                        resolve(data);
                    })
                    .catch(reject)
                    .finally(() => {
                        if (timeoutId) clearTimeout(timeoutId);
                    });
            }
        });
    }

    // 4. Button Selectors & Active State Check

    const LIKE_BUTTON_SELECTORS = [
        'ytd-watch-metadata ytd-segmented-like-dislike-button-renderer like-button-view-model button',
        'ytd-watch-metadata segmented-like-dislike-button-view-model like-button-view-model button',
        'ytd-watch-metadata #segmented-like-button button',
        'ytd-watch-flexy ytd-segmented-like-dislike-button-renderer like-button-view-model button',
        'ytd-watch-flexy segmented-like-dislike-button-view-model like-button-view-model button',
        'ytd-watch-flexy #segmented-like-button button',
        'ytd-watch-flexy ytd-toggle-button-renderer#like-button button',
        'ytd-reel-video-renderer[is-active] #like-button button',
        'ytd-reel-video-renderer[is-active] like-button-view-model button',
        'ytd-reel-video-renderer[is-active] ytd-reel-player-overlay-renderer #like-button button'
    ];

    const DISLIKE_BUTTON_SELECTORS = [
        'ytd-watch-metadata ytd-segmented-like-dislike-button-renderer dislike-button-view-model button',
        'ytd-watch-metadata segmented-like-dislike-button-view-model dislike-button-view-model button',
        'ytd-watch-metadata #segmented-dislike-button button',
        'ytd-watch-flexy ytd-segmented-like-dislike-button-renderer dislike-button-view-model button',
        'ytd-watch-flexy segmented-like-dislike-button-view-model dislike-button-view-model button',
        'ytd-watch-flexy #segmented-dislike-button button',
        'ytd-watch-flexy ytd-toggle-button-renderer#dislike-button button',
        'ytd-reel-video-renderer[is-active] #dislike-button button',
        'ytd-reel-video-renderer[is-active] dislike-button-view-model button',
        'ytd-reel-video-renderer[is-active] ytd-reel-player-overlay-renderer #dislike-button button'
    ];

    const LIKE_BUTTON_SELECTOR_STR = LIKE_BUTTON_SELECTORS.join(', ');
    const DISLIKE_BUTTON_SELECTOR_STR = DISLIKE_BUTTON_SELECTORS.join(', ');

    function getLikeButton() {
        for (const selector of LIKE_BUTTON_SELECTORS) {
            const btn = document.querySelector(selector);
            if (btn && (btn.offsetParent !== null || btn.getClientRects().length > 0)) {
                return btn;
            }
        }
        return null;
    }

    function getDislikeButton() {
        for (const selector of DISLIKE_BUTTON_SELECTORS) {
            const btn = document.querySelector(selector);
            if (btn && (btn.offsetParent !== null || btn.getClientRects().length > 0)) {
                return btn;
            }
        }
        return null;
    }

    function isButtonActive(btn) {
        if (!btn) return false;
        // Check only the button itself and its immediate toggle wrapper
        const ariaPressed = btn.getAttribute('aria-pressed');
        const ariaChecked = btn.getAttribute('aria-checked');
        if (ariaPressed === 'true' || ariaChecked === 'true') return true;
        if (ariaPressed === 'false' || ariaChecked === 'false') return false;

        const wrapper = btn.closest('yt-button-shape, ytd-toggle-button-renderer');
        if (wrapper) {
            return (
                wrapper.getAttribute('aria-pressed') === 'true' ||
                wrapper.getAttribute('aria-checked') === 'true'
            );
        }
        return false;
    }

    function isButtonDomSynced(videoId) {
        if (window.location.pathname === '/watch') {
            const flexy = document.querySelector('ytd-watch-flexy');
            const domVid = flexy?.getAttribute('video-id');
            if (domVid && domVid !== videoId) {
                return false;
            }
        }
        return true;
    }

    function getShortsLabelElement(btn) {
        const shortsWrapper = btn.closest('ytd-reel-video-renderer, ytd-reel-player-overlay-renderer');
        if (!shortsWrapper) return null;
        const labelContainer = btn.closest('ytd-toggle-button-renderer, dislike-button-view-model, #dislike-button');
        return labelContainer?.querySelector('.yt-spec-button-shape-with-label__label') || null;
    }

    function clearDislikeCount() {
        document.querySelectorAll('.ryd-dislike-text').forEach((el) => {
            const btn = el.closest('button');
            if (btn) {
                if (btn.dataset.rydOrigAriaLabel !== undefined) {
                    btn.setAttribute('aria-label', btn.dataset.rydOrigAriaLabel);
                    delete btn.dataset.rydOrigAriaLabel;
                }
                if (btn.dataset.rydOrigTitle !== undefined) {
                    btn.setAttribute('title', btn.dataset.rydOrigTitle);
                    delete btn.dataset.rydOrigTitle;
                }
            }
            el.remove();
        });
        document.querySelectorAll('[data-ryd-orig-text]').forEach((label) => {
            label.textContent = label.dataset.rydOrigText;
            delete label.dataset.rydOrigText;
            const btn = label.closest('ytd-toggle-button-renderer, dislike-button-view-model, #dislike-button')?.querySelector('button');
            if (btn) {
                if (btn.dataset.rydOrigAriaLabel !== undefined) {
                    btn.setAttribute('aria-label', btn.dataset.rydOrigAriaLabel);
                    delete btn.dataset.rydOrigAriaLabel;
                }
                if (btn.dataset.rydOrigTitle !== undefined) {
                    btn.setAttribute('title', btn.dataset.rydOrigTitle);
                    delete btn.dataset.rydOrigTitle;
                }
            }
        });
    }

    // 5. UI Updates & Rendering

    function renderDislikeCount(dislikeCount, animationDirection = null) {
        const btn = getDislikeButton();
        if (!btn) return;

        const formattedCount = formatNumber(dislikeCount);
        const fullDislikes = (dislikeCount || 0).toLocaleString();

        // On Shorts, if YouTube shows a separate "Dislike" text label, replace it cleanly
        const shortsLabel = getShortsLabelElement(btn);
        if (shortsLabel) {
            if (shortsLabel.dataset.rydOrigText === undefined) {
                shortsLabel.dataset.rydOrigText = shortsLabel.textContent || '';
            }
            shortsLabel.textContent = formattedCount;
            const staleInline = btn.querySelector('.ryd-dislike-text');
            if (staleInline) staleInline.remove();
        } else {
            let textContainer = btn.querySelector('.ryd-dislike-text');

            if (!textContainer) {
                const buttonShape = btn.querySelector('.yt-spec-button-shape-next__icon') || btn.querySelector('yt-icon');
                textContainer = document.createElement('span');
                textContainer.className = 'ryd-dislike-text yt-spec-button-shape-next__button-text-content';

                const innerSpan = document.createElement('span');
                innerSpan.className = 'ryd-dislike-inner';
                innerSpan.textContent = formattedCount;
                textContainer.appendChild(innerSpan);

                if (buttonShape && buttonShape.parentNode) {
                    buttonShape.parentNode.insertBefore(textContainer, buttonShape.nextSibling);
                } else {
                    btn.appendChild(textContainer);
                }
            } else {
                let innerSpan = textContainer.querySelector('.ryd-dislike-inner');
                if (!innerSpan) {
                    innerSpan = document.createElement('span');
                    innerSpan.className = 'ryd-dislike-inner';
                    textContainer.replaceChildren(innerSpan);
                }

                if (animationDirection) {
                    innerSpan.classList.remove('ryd-anim-up', 'ryd-anim-down');
                    void innerSpan.offsetWidth; // Force reflow to replay CSS animation

                    innerSpan.textContent = formattedCount;
                    innerSpan.classList.add(animationDirection === 'up' ? 'ryd-anim-up' : 'ryd-anim-down');
                } else {
                    innerSpan.textContent = formattedCount;
                }
            }
            if (videoStats.id) {
                textContainer.dataset.rydVideoId = videoStats.id;
            }
        }

        if (btn.dataset.rydOrigAriaLabel === undefined) {
            btn.dataset.rydOrigAriaLabel = btn.getAttribute('aria-label') || '';
        }
        if (btn.dataset.rydOrigTitle === undefined) {
            btn.dataset.rydOrigTitle = btn.getAttribute('title') || '';
        }
        btn.setAttribute('aria-label', `${fullDislikes} dislikes`);
        btn.setAttribute('title', `${fullDislikes} dislikes`);
    }

    function applyStateToUI(animate = false) {
        if (!videoStats.id) return;

        const effectiveDislikes = Math.max(0, videoStats.baseDislikes + (videoStats.userVote === -1 ? 1 : 0));
        const effectiveLikes = Math.max(0, videoStats.baseLikes + (videoStats.userVote === 1 ? 1 : 0));

        let animationDirection = null;
        if (animate && videoStats.renderedDislikes !== null) {
            if (effectiveDislikes > videoStats.renderedDislikes) {
                animationDirection = 'up';
            } else if (effectiveDislikes < videoStats.renderedDislikes) {
                animationDirection = 'down';
            }
        }

        videoStats.renderedDislikes = effectiveDislikes;
        videoStats.renderedLikes = effectiveLikes;

        renderDislikeCount(effectiveDislikes, animationDirection);
    }

    // 6. Real-time Interactive Click Handlers

    function syncVoteAfterClick(targetId, clickedKind, beforePressed) {
        setTimeout(() => {
            if (videoStats.id !== targetId || getVideoId() !== targetId) return;
            const dislikeBtn = getDislikeButton();
            const likeBtn = getLikeButton();
            const afterPressed = clickedKind === 'dislike'
                ? isButtonActive(dislikeBtn)
                : isButtonActive(likeBtn);

            // Ignore clicks that YouTube did not apply (e.g. signed-out "Sign in" popup)
            if (afterPressed === beforePressed) return;

            if (isButtonActive(dislikeBtn)) {
                videoStats.userVote = -1;
            } else if (isButtonActive(likeBtn)) {
                videoStats.userVote = 1;
            } else {
                videoStats.userVote = 0;
            }

            applyStateToUI(true);
        }, 80);
    }

    // Global capture listener to detect main video like/dislike clicks safely
    document.addEventListener('click', (e) => {
        if (!(e.target instanceof Element) || !videoStats.id) return;

        const dislikeBtn = e.target.closest(DISLIKE_BUTTON_SELECTOR_STR);
        if (dislikeBtn) {
            syncVoteAfterClick(videoStats.id, 'dislike', isButtonActive(dislikeBtn));
            return;
        }

        const likeBtn = e.target.closest(LIKE_BUTTON_SELECTOR_STR);
        if (likeBtn) {
            syncVoteAfterClick(videoStats.id, 'like', isButtonActive(likeBtn));
        }
    }, true);

    // 7. Live Polling & Video Processing

    async function processCurrentVideo(bypassCache = false) {
        const videoId = getVideoId();
        if (!videoId) {
            clearDislikeCount();
            videoStats.id = null;
            return;
        }
        if (fetchingVideoId === videoId) return;

        if (videoStats.id !== videoId) {
            clearDislikeCount();
            videoStats = {
                id: videoId,
                baseLikes: 0,
                baseDislikes: 0,
                userVote: 0,
                renderedDislikes: null,
                renderedLikes: null
            };
        }

        try {
            fetchingVideoId = videoId;
            const data = await fetchDislikeData(videoId, bypassCache);
            const currentIdCheck = getVideoId();

            if (currentIdCheck === videoId) {
                const synced = isButtonDomSynced(videoId);
                const dislikeBtn = synced ? getDislikeButton() : null;
                const likeBtn = synced ? getLikeButton() : null;

                const isDisliked = isButtonActive(dislikeBtn);
                const isLiked = isButtonActive(likeBtn);

                if (isDisliked) {
                    videoStats.userVote = -1;
                } else if (isLiked) {
                    videoStats.userVote = 1;
                } else {
                    videoStats.userVote = 0;
                }

                // Calculate genuine base counts from server response
                videoStats.baseDislikes = Math.max(0, (data.dislikes || 0) - (videoStats.userVote === -1 ? 1 : 0));
                videoStats.baseLikes = Math.max(0, (data.likes || 0) - (videoStats.userVote === 1 ? 1 : 0));

                if (synced) {
                    applyStateToUI(videoStats.renderedDislikes !== null);
                }
            }
        } catch (error) {
            console.warn('[RYD] Unable to retrieve dislike data:', error);
            if (getVideoId() === videoId) {
                clearDislikeCount();
            }
        } finally {
            if (fetchingVideoId === videoId) {
                fetchingVideoId = null;
            }
            navPending = false;
        }
    }

    function startLivePolling() {
        if (livePollInterval) clearInterval(livePollInterval);
        // Refresh live stats every 25 seconds in background
        livePollInterval = setInterval(() => {
            if (!document.hidden && getVideoId()) {
                processCurrentVideo(true);
            }
        }, 25000);
    }

    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && getVideoId()) {
            processCurrentVideo(true);
        }
    });

    // 8. Navigation & DOM Observers

    function scheduleVideoProcess(delay = 200) {
        if (navTimer) clearTimeout(navTimer);
        navTimer = setTimeout(() => {
            navTimer = null;
            processCurrentVideo(false);
        }, delay);
    }

    window.addEventListener('yt-navigate-finish', () => {
        lastHref = window.location.href;
        navPending = true;
        clearDislikeCount();
        videoStats.id = null;
        scheduleVideoProcess(300);
    });

    window.addEventListener('yt-page-data-updated', () => {
        scheduleVideoProcess(200);
    });

    window.addEventListener('popstate', () => {
        lastHref = window.location.href;
        navPending = true;
        clearDislikeCount();
        scheduleVideoProcess(200);
    });

    let lastObserverCheck = 0;
    const domObserver = new MutationObserver(() => {
        const hrefChanged = window.location.href !== lastHref;
        if (hrefChanged) {
            lastHref = window.location.href;
            navPending = true;
            clearDislikeCount();
            videoStats.id = null;
            scheduleVideoProcess(250);
            return;
        }

        if (navPending || observerRafId) return;
        const now = Date.now();
        if (now - lastObserverCheck < 300) return;
        lastObserverCheck = now;

        observerRafId = requestAnimationFrame(() => {
            observerRafId = null;
            const videoId = getVideoId();
            if (!videoId) return;

            if (videoStats.id !== videoId) {
                processCurrentVideo(false);
            } else if (videoStats.renderedDislikes !== null && isButtonDomSynced(videoId)) {
                const dislikeBtn = getDislikeButton();
                if (!dislikeBtn) return;
                const shortsLabel = getShortsLabelElement(dislikeBtn);
                const missingInline = !shortsLabel && !dislikeBtn.querySelector('.ryd-dislike-text');
                const missingShorts = shortsLabel && shortsLabel.dataset.rydOrigText === undefined;
                if (missingInline || missingShorts) {
                    applyStateToUI(false);
                }
            }
        });
    });

    function startDomObserver() {
        const target = document.querySelector('ytd-app') || document.body || document.documentElement;
        domObserver.disconnect();
        domObserver.observe(target, {
            childList: true,
            subtree: true,
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            startDomObserver();
            scheduleVideoProcess(500);
            startLivePolling();
        });
    } else {
        startDomObserver();
        scheduleVideoProcess(500);
        startLivePolling();
    }

    console.log('[RYD] YouTube Dislike Return initialized.');
})();
