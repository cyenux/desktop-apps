/*
 * SPDX-FileCopyrightText: Halo Business
 * SPDX-License-Identifier: AGPL-3.0-only
 */

(function () {
    'use strict';

    var SVG_USER = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
    var SVG_LOCK = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
    var SVG_SHIELD = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>';
    var SVG_EYE_OFF = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
    var SVG_EYE_ON = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
    var SVG_BACK = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>';
    var SVG_REFRESH = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>';
    var SVG_GLOBE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';
    var SVG_CHEVRON = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>';

    var ACCOUNT_RE = /^\S{1,64}$/;
    var PASSWORD_RE = /^\S{1,64}$/;
    var CAPTCHA_RE = /^\S{4}$/;

    function isAlreadyAuthenticatedInProcess() {
        return !!(window.utils && window.utils.inParams && window.utils.inParams.authenticated === '1');
    }

    if (isAlreadyAuthenticatedInProcess()) {
        window.__haloAuthUnlocked = true;
        return;
    }

    window.__haloAuthUnlocked = false;
    if (document.body) {
        document.body.classList.add('halo-auth-locked');
    }

    function normalizeLangCode(raw) {
        var s = String(raw || '').toLowerCase();
        return s.indexOf('id') === 0 ? 'id-ID' : 'en-US';
    }

    function getAcceptLanguage(langCode) {
        return String(langCode || '').toLowerCase().indexOf('id') === 0 ? 'id' : 'en';
    }

    function detectPlatform() {
        var ua = (navigator.userAgent || '').toLowerCase();
        var plat = (navigator.platform || '').toLowerCase();
        if (ua.indexOf('mac') >= 0 || plat.indexOf('mac') >= 0) {
            return 'macOS';
        }
        if (ua.indexOf('win') >= 0 || plat.indexOf('win') >= 0) {
            return 'Windows';
        }
        return 'Linux';
    }

    function getDeviceId() {
        var key = 'halo_device_id';
        try {
            var existing = localStorage.getItem(key);
            if (existing) {
                return existing;
            }
            var generated = (window.utils && window.utils.fn && window.utils.fn.uuid)
                ? window.utils.fn.uuid()
                : ('halo-' + Date.now() + '-' + Math.random().toString(16).slice(2));
            localStorage.setItem(key, generated);
            return generated;
        } catch (e) {
            return 'halo-' + Date.now();
        }
    }

    function tr(key) {
        return (window.utils && window.utils.Lang && window.utils.Lang[key]) || key;
    }

    function sanitizeBaseUrl(url) {
        return String(url || '').trim().replace(/\/+$/, '');
    }

    function loadAuthConfig() {
        return new Promise(function (resolve) {
            var fallback = (window.__HALO_AUTH_CONFIG__ && window.__HALO_AUTH_CONFIG__.apiBaseUrl)
                ? sanitizeBaseUrl(window.__HALO_AUTH_CONFIG__.apiBaseUrl)
                : '';
            try {
                var xhr = new XMLHttpRequest();
                xhr.open('GET', './auth-config.json', true);
                xhr.timeout = 3000;
                xhr.onreadystatechange = function () {
                    if (xhr.readyState !== 4) {
                        return;
                    }
                    try {
                        if (xhr.responseText) {
                            var parsed = JSON.parse(xhr.responseText);
                            if (parsed && parsed.apiBaseUrl) {
                                resolve({ apiBaseUrl: sanitizeBaseUrl(parsed.apiBaseUrl) });
                                return;
                            }
                        }
                    } catch (err) {
                        // Fall through to build-time embedded config.
                    }
                    resolve({ apiBaseUrl: fallback });
                };
                xhr.onerror = function () {
                    resolve({ apiBaseUrl: fallback });
                };
                xhr.ontimeout = function () {
                    resolve({ apiBaseUrl: fallback });
                };
                xhr.send(null);
            } catch (err) {
                resolve({ apiBaseUrl: fallback });
            }
        });
    }

    function httpRequestJson(method, url, body, langCode) {
        return new Promise(function (resolve, reject) {
            var xhr = new XMLHttpRequest();
            xhr.open(method, url, true);
            xhr.timeout = 15000;
            xhr.setRequestHeader('X-Device-ID', getDeviceId());
            xhr.setRequestHeader('X-Device-Platform', detectPlatform());
            xhr.setRequestHeader('Accept-Language', getAcceptLanguage(langCode));
            if (method === 'POST') {
                xhr.setRequestHeader('Content-Type', 'application/json');
            }
            xhr.onreadystatechange = function () {
                if (xhr.readyState !== 4) {
                    return;
                }
                if (xhr.status === 0) {
                    reject({ type: 'network' });
                    return;
                }
                try {
                    var data = JSON.parse(xhr.responseText || '{}');
                    resolve({ status: xhr.status, json: data });
                } catch (e) {
                    reject({ type: 'parse', status: xhr.status });
                }
            };
            xhr.onerror = function () {
                reject({ type: 'network' });
            };
            xhr.ontimeout = function () {
                reject({ type: 'network' });
            };
            xhr.send(body ? JSON.stringify(body) : null);
        });
    }

    function createAuthGateController() {
        var state = {
            apiBaseUrl: '',
            configReady: false,
            navLoaded: false,
            rsaPublicKey: '',
            captchaRequired: false,
            captchaId: '',
            captchaImage: '',
            captchaLoading: false,
            captchaFailed: false,
            step: 'account', // 'account' | 'password'
            username: '',
            password: '',
            captchaCode: '',
            passwordVisible: false,
            submitting: false,
            errorText: '',
            langMenuOpen: false,
            langCode: normalizeLangCode(window.utils && window.utils.Lang && window.utils.Lang.id),
            inputsFocused: { account: false, password: false, captcha: false },
            inputsInvalid: { account: false, password: false, captcha: false }
        };

        var rootEl = null;
        var els = {};

        function buildDom() {
            document.body.classList.add('halo-auth-locked');
            rootEl = document.createElement('div');
            rootEl.id = 'halo-auth-gate';

            rootEl.innerHTML =
                '<div class="halo-auth-logo">' +
                '  <div class="halo-auth-slogan" data-auth-l10n="authPlatformSlogan"></div>' +
                '</div>' +
                '<div class="halo-auth-card">' +
                '  <div class="halo-auth-title">' +
                '    <button type="button" class="halo-auth-back" style="display:none" aria-label="Back">' + SVG_BACK + '</button>' +
                '    <span class="halo-auth-title-text"></span>' +
                '  </div>' +
                '  <div class="halo-auth-form">' +
                '    <div class="halo-auth-input-wrap halo-auth-wrap-account">' +
                '      <span class="halo-auth-prefix">' + SVG_USER + '</span>' +
                '      <input type="text" class="halo-auth-input halo-auth-input-account" maxlength="64" autocomplete="off" spellcheck="false" />' +
                '    </div>' +
                '    <div class="halo-auth-step-password" style="display:none">' +
                '      <div class="halo-auth-input-wrap halo-auth-wrap-password">' +
                '        <span class="halo-auth-prefix">' + SVG_LOCK + '</span>' +
                '        <input type="password" class="halo-auth-input halo-auth-input-password" maxlength="64" autocomplete="off" />' +
                '        <span class="halo-auth-suffix">' +
                '          <button type="button" class="halo-auth-eye-btn" tabindex="-1">' + SVG_EYE_OFF + '</button>' +
                '        </span>' +
                '      </div>' +
                '      <div class="halo-auth-input-wrap halo-auth-wrap-captcha" style="display:none">' +
                '        <span class="halo-auth-prefix">' + SVG_SHIELD + '</span>' +
                '        <input type="text" class="halo-auth-input halo-auth-input-captcha" maxlength="4" autocomplete="off" spellcheck="false" />' +
                '        <span class="halo-auth-suffix">' +
                '          <span class="halo-auth-captcha-box">' +
                '            <img class="halo-auth-captcha-img" alt="" />' +
                '            <span class="halo-auth-refresh-icon">' + SVG_REFRESH + '</span>' +
                '          </span>' +
                '        </span>' +
                '      </div>' +
                '    </div>' +
                '    <button type="button" class="halo-auth-submit">' +
                '      <span class="halo-auth-btn-spinner" style="display:none"></span>' +
                '      <span class="halo-auth-submit-label"></span>' +
                '    </button>' +
                '  </div>' +
                '  <div class="halo-auth-error" style="display:none"></div>' +
                '</div>' +
                '<div class="halo-auth-footer">' +
                '  <div class="halo-auth-lang-wrap">' +
                '    <button type="button" class="halo-auth-lang-trigger">' +
                '      ' + SVG_GLOBE +
                '      <span class="halo-auth-lang-current"></span>' +
                '      <span class="halo-auth-lang-chevron">' + SVG_CHEVRON + '</span>' +
                '    </button>' +
                '    <div class="halo-auth-lang-menu" style="display:none">' +
                '      <button type="button" class="halo-auth-lang-item" data-lang="en-US">English</button>' +
                '      <button type="button" class="halo-auth-lang-item" data-lang="id-ID">Bahasa Indonesia</button>' +
                '    </div>' +
                '  </div>' +
                '</div>';

            document.body.appendChild(rootEl);

            els = {
                slogan: rootEl.querySelector('.halo-auth-slogan'),
                backBtn: rootEl.querySelector('.halo-auth-back'),
                titleText: rootEl.querySelector('.halo-auth-title-text'),
                wrapAccount: rootEl.querySelector('.halo-auth-wrap-account'),
                inputAccount: rootEl.querySelector('.halo-auth-input-account'),
                stepPassword: rootEl.querySelector('.halo-auth-step-password'),
                wrapPassword: rootEl.querySelector('.halo-auth-wrap-password'),
                inputPassword: rootEl.querySelector('.halo-auth-input-password'),
                eyeBtn: rootEl.querySelector('.halo-auth-eye-btn'),
                wrapCaptcha: rootEl.querySelector('.halo-auth-wrap-captcha'),
                inputCaptcha: rootEl.querySelector('.halo-auth-input-captcha'),
                captchaBox: rootEl.querySelector('.halo-auth-captcha-box'),
                captchaImg: rootEl.querySelector('.halo-auth-captcha-img'),
                refreshIcon: rootEl.querySelector('.halo-auth-refresh-icon'),
                submitBtn: rootEl.querySelector('.halo-auth-submit'),
                spinner: rootEl.querySelector('.halo-auth-btn-spinner'),
                submitLabel: rootEl.querySelector('.halo-auth-submit-label'),
                errorBox: rootEl.querySelector('.halo-auth-error'),
                langTrigger: rootEl.querySelector('.halo-auth-lang-trigger'),
                langCurrent: rootEl.querySelector('.halo-auth-lang-current'),
                langChevron: rootEl.querySelector('.halo-auth-lang-chevron'),
                langMenu: rootEl.querySelector('.halo-auth-lang-menu'),
                langItems: rootEl.querySelectorAll('.halo-auth-lang-item')
            };

            bindEvents();
            render();
            focusActiveInput();
        }

        function focusActiveInput() {
            window.requestAnimationFrame(function () {
                if (!rootEl) {
                    return;
                }
                if (state.step === 'account' && els.inputAccount) {
                    els.inputAccount.focus();
                } else if (state.step === 'password' && els.inputPassword) {
                    els.inputPassword.focus();
                }
            });
        }

        function isSubmitEnabled() {
            if (!state.configReady || !state.apiBaseUrl || state.submitting) {
                return false;
            }
            if (state.step === 'account') {
                return state.username.trim().length > 0;
            }
            if (!PASSWORD_RE.test(state.password)) {
                return false;
            }
            if (state.captchaRequired) {
                if (state.captchaFailed || !CAPTCHA_RE.test(state.captchaCode)) {
                    return false;
                }
            }
            return true;
        }

        function render() {
            if (!rootEl) {
                return;
            }

            els.slogan.textContent = tr('authPlatformSlogan');

            els.inputAccount.placeholder = tr('authPlaceholderAccount');
            els.inputPassword.placeholder = tr('authPlaceholderPassword');
            els.inputCaptcha.placeholder = tr('authPlaceholderCaptcha');

            if (state.step === 'account') {
                els.backBtn.style.display = 'none';
                els.titleText.textContent = tr('authEnterAccount');
                els.wrapAccount.style.display = 'flex';
                els.stepPassword.style.display = 'none';
                els.submitLabel.textContent = tr('authBtnNext');
            } else {
                els.backBtn.style.display = 'inline-flex';
                els.titleText.textContent = tr('authPasswordLogin');
                els.wrapAccount.style.display = 'none';
                els.stepPassword.style.display = 'block';
                els.submitLabel.textContent = state.submitting ? tr('authLoggingIn') : tr('authBtnLogin');
            }

            els.inputPassword.type = state.passwordVisible ? 'text' : 'password';
            els.eyeBtn.innerHTML = state.passwordVisible ? SVG_EYE_ON : SVG_EYE_OFF;
            els.eyeBtn.classList.toggle('is-visible', state.passwordVisible);

            els.wrapCaptcha.style.display = state.captchaRequired ? 'flex' : 'none';
            if (state.captchaImage) {
                els.captchaImg.src = state.captchaImage;
                els.captchaImg.style.display = 'block';
            } else {
                els.captchaImg.removeAttribute('src');
                els.captchaImg.style.display = 'none';
            }
            els.refreshIcon.classList.toggle('is-spin', state.captchaLoading);

            els.wrapAccount.classList.toggle('is-focused', state.inputsFocused.account);
            els.wrapAccount.classList.toggle('is-error', state.inputsInvalid.account);
            els.wrapPassword.classList.toggle('is-focused', state.inputsFocused.password);
            els.wrapPassword.classList.toggle('is-error', state.inputsInvalid.password);
            els.wrapCaptcha.classList.toggle('is-focused', state.inputsFocused.captcha);
            els.wrapCaptcha.classList.toggle('is-error', state.inputsInvalid.captcha);

            els.spinner.style.display = state.submitting ? 'inline-block' : 'none';
            els.submitBtn.disabled = !isSubmitEnabled();

            if (state.errorText) {
                els.errorBox.textContent = state.errorText;
                els.errorBox.style.display = 'block';
            } else {
                els.errorBox.textContent = '';
                els.errorBox.style.display = 'none';
            }

            els.langCurrent.textContent = state.langCode === 'id-ID' ? tr('authLangIndonesian') : tr('authLangEnglish');
            els.langChevron.classList.toggle('is-open', state.langMenuOpen);
            els.langMenu.style.display = state.langMenuOpen ? 'block' : 'none';
            for (var i = 0; i < els.langItems.length; i++) {
                var item = els.langItems[i];
                item.classList.toggle('is-selected', item.getAttribute('data-lang') === state.langCode);
            }
        }

        function fetchNavConfig() {
            if (!state.apiBaseUrl) {
                return Promise.reject({ type: 'config' });
            }
            var url = state.apiBaseUrl + '/api/v1/nav/config?version=1&platform=' + encodeURIComponent(detectPlatform());
            return httpRequestJson('GET', url, null, state.langCode).then(function (res) {
                if (!res.json || res.json.code !== 0 || !res.json.data || !res.json.data.features || !res.json.data.features.login) {
                    throw { type: 'server', msg: (res.json && res.json.msg) || '' };
                }
                var loginCfg = res.json.data.features.login;
                state.rsaPublicKey = loginCfg.rsa || '';
                state.captchaRequired = Number(loginCfg.captcha_type) === 1;
                state.navLoaded = true;
                return loginCfg;
            });
        }

        function fetchCaptcha() {
            if (!state.apiBaseUrl || state.captchaLoading) {
                return Promise.resolve(false);
            }
            state.captchaLoading = true;
            state.captchaImage = '';
            render();

            return httpRequestJson('GET', state.apiBaseUrl + '/api/v1/auth/captcha', null, state.langCode)
                .then(function (res) {
                    state.captchaLoading = false;
                    if (res.json && res.json.code === 0 && res.json.data && res.json.data.captcha_id) {
                        state.captchaId = res.json.data.captcha_id;
                        state.captchaImage = res.json.data.captcha_image || '';
                        state.captchaFailed = false;
                        render();
                        return true;
                    }
                    state.captchaFailed = true;
                    state.errorText = (res.json && res.json.msg) || tr('authErrCaptchaLoad');
                    render();
                    return false;
                })
                .catch(function () {
                    state.captchaLoading = false;
                    state.captchaFailed = true;
                    state.errorText = tr('authErrNetwork');
                    render();
                    return false;
                });
        }

        function handleNextStep() {
            if (!state.configReady || !state.apiBaseUrl) {
                state.errorText = tr('authErrConfig');
                render();
                return;
            }
            var trimmed = els.inputAccount.value.trim();
            state.username = trimmed;
            els.inputAccount.value = trimmed;

            if (!ACCOUNT_RE.test(trimmed)) {
                state.inputsInvalid.account = true;
                state.errorText = tr('authErrAccountFormat');
                render();
                return;
            }

            state.inputsInvalid.account = false;
            state.errorText = '';
            state.step = 'password';
            state.password = '';
            state.captchaCode = '';
            state.inputsInvalid.password = false;
            state.inputsInvalid.captcha = false;
            els.inputPassword.value = '';
            els.inputCaptcha.value = '';
            render();
            focusActiveInput();

            var ensureConfig = state.navLoaded
                ? Promise.resolve()
                : fetchNavConfig().catch(function () { return null; });
            ensureConfig.then(function () {
                if (state.captchaRequired) {
                    return fetchCaptcha();
                }
                render();
                return true;
            });
        }

        function handleBackToAccount() {
            if (state.submitting) {
                return;
            }
            state.step = 'account';
            state.password = '';
            state.captchaCode = '';
            state.passwordVisible = false;
            state.errorText = '';
            state.inputsInvalid.password = false;
            state.inputsInvalid.captcha = false;
            els.inputPassword.value = '';
            els.inputCaptcha.value = '';
            render();
            focusActiveInput();
        }

        function unlockOffice(userDisplayName) {
            window.__haloAuthUnlocked = true;
            state.password = '';
            state.captchaCode = '';
            if (els.inputPassword) {
                els.inputPassword.value = '';
            }
            if (els.inputCaptcha) {
                els.inputCaptcha.value = '';
            }
            document.body.classList.remove('halo-auth-locked');
            if (rootEl && rootEl.parentNode) {
                rootEl.parentNode.removeChild(rootEl);
            }
            rootEl = null;

            if (window.sdk) {
                window.sdk.LocalFileRecovers();
                window.sdk.LocalFileRecents();
                window.sdk.command('auth:success', JSON.stringify({ user: userDisplayName || '' }));
            }
        }

        function handleLoginSubmit() {
            if (state.submitting) {
                return;
            }
            if (!state.configReady || !state.apiBaseUrl) {
                state.errorText = tr('authErrConfig');
                render();
                return;
            }
            if (!PASSWORD_RE.test(state.password)) {
                state.inputsInvalid.password = true;
                state.errorText = tr('authErrPasswordFormat');
                render();
                return;
            }
            if (state.captchaRequired && !CAPTCHA_RE.test(state.captchaCode)) {
                state.inputsInvalid.captcha = true;
                state.errorText = tr('authErrCaptchaFormat');
                render();
                return;
            }

            state.submitting = true;
            state.errorText = '';
            render();

            var navPromise = state.navLoaded ? Promise.resolve() : fetchNavConfig();
            navPromise
                .then(function () {
                    if (state.captchaRequired && !state.captchaId) {
                        return fetchCaptcha().then(function (ok) {
                            if (!ok) {
                                throw { type: 'handled' };
                            }
                        });
                    }
                    return null;
                })
                .then(function () {
                    var payloadPassword = state.password;
                    if (state.rsaPublicKey) {
                        payloadPassword = window.HaloAuthCrypto.encryptPassword(state.rsaPublicKey, state.password);
                    }
                    var body = {
                        username: state.username,
                        password: payloadPassword,
                        captcha_id: state.captchaRequired ? state.captchaId : '',
                        captcha_code: state.captchaRequired ? state.captchaCode : '',
                        device_info: {
                            system_name: detectPlatform(),
                            device_model: detectPlatform()
                        }
                    };
                    return httpRequestJson('POST', state.apiBaseUrl + '/api/v1/auth/login', body, state.langCode);
                })
                .then(function (res) {
                    state.submitting = false;
                    var payload = res && res.json ? res.json : {};
                    if (payload.code === 0 && payload.data) {
                        var data = payload.data;
                        var tenants = Array.isArray(data.tenants) ? data.tenants : [];
                        if (tenants.length > 1) {
                            state.errorText = tr('authErrMultiTenant');
                            state.password = '';
                            els.inputPassword.value = '';
                            render();
                            if (state.captchaRequired) {
                                state.captchaCode = '';
                                els.inputCaptcha.value = '';
                                fetchCaptcha();
                            }
                            return;
                        }
                        if (tenants.length === 1 || (data.password_change_status === 1 && data.force_password_code)) {
                            var firstUser = (tenants[0] && tenants[0].user && tenants[0].user.name) || '';
                            unlockOffice(firstUser);
                            return;
                        }
                        state.errorText = tr('authErrLoginFailed');
                        render();
                        return;
                    }

                    state.errorText = payload.msg || tr('authErrLoginFailed');
                    render();
                    if (state.captchaRequired) {
                        state.captchaCode = '';
                        els.inputCaptcha.value = '';
                        fetchCaptcha();
                    }
                })
                .catch(function (err) {
                    state.submitting = false;
                    if (err && err.type === 'handled') {
                        render();
                        return;
                    }
                    if (err && err.type === 'config') {
                        state.errorText = tr('authErrConfig');
                    } else if (err && err.type === 'server' && err.msg) {
                        state.errorText = err.msg;
                    } else {
                        state.errorText = tr('authErrNetwork');
                    }
                    render();
                    if (state.captchaRequired) {
                        state.captchaCode = '';
                        els.inputCaptcha.value = '';
                        fetchCaptcha();
                    }
                });
        }

        function handleLanguageSelect(newLangCode) {
            var normalized = normalizeLangCode(newLangCode);
            state.langCode = normalized;
            state.langMenuOpen = false;
            state.errorText = '';
            if (window.utils && window.utils.Lang && typeof window.utils.Lang.change === 'function') {
                try {
                    window.utils.Lang.change(normalized);
                } catch (err) {
                    // Downstream start-page widgets are still hidden until unlock.
                }
            }
            if (window.sdk && typeof window.sdk.command === 'function') {
                window.sdk.command('auth:setlang', JSON.stringify({ langid: normalized }));
            }
            render();
        }

        function bindEvents() {
            els.inputAccount.addEventListener('input', function (e) {
                state.username = e.target.value;
                state.inputsInvalid.account = false;
                state.errorText = '';
                render();
            });
            els.inputAccount.addEventListener('focus', function () {
                state.inputsFocused.account = true;
                render();
            });
            els.inputAccount.addEventListener('blur', function () {
                state.inputsFocused.account = false;
                render();
            });
            els.inputAccount.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.which === 13) {
                    e.preventDefault();
                    handleNextStep();
                }
            });

            els.inputPassword.addEventListener('input', function (e) {
                var clean = e.target.value.replace(/[^\u0020-\u007E]/g, '');
                if (clean !== e.target.value) {
                    e.target.value = clean;
                }
                state.password = clean;
                state.inputsInvalid.password = false;
                state.errorText = '';
                render();
            });
            els.inputPassword.addEventListener('focus', function () {
                state.inputsFocused.password = true;
                render();
            });
            els.inputPassword.addEventListener('blur', function () {
                state.inputsFocused.password = false;
                render();
            });
            els.inputPassword.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.which === 13) {
                    e.preventDefault();
                    if (!els.submitBtn.disabled) {
                        handleLoginSubmit();
                    }
                }
            });

            els.inputCaptcha.addEventListener('input', function (e) {
                state.captchaCode = e.target.value;
                state.inputsInvalid.captcha = false;
                state.errorText = '';
                render();
            });
            els.inputCaptcha.addEventListener('focus', function () {
                state.inputsFocused.captcha = true;
                render();
            });
            els.inputCaptcha.addEventListener('blur', function () {
                state.inputsFocused.captcha = false;
                render();
            });
            els.inputCaptcha.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.which === 13) {
                    e.preventDefault();
                    if (!els.submitBtn.disabled) {
                        handleLoginSubmit();
                    }
                }
            });

            els.eyeBtn.addEventListener('click', function () {
                state.passwordVisible = !state.passwordVisible;
                render();
            });

            els.captchaBox.addEventListener('click', function () {
                state.errorText = '';
                fetchCaptcha();
            });

            els.backBtn.addEventListener('click', handleBackToAccount);

            els.submitBtn.addEventListener('click', function () {
                if (state.step === 'account') {
                    handleNextStep();
                } else {
                    handleLoginSubmit();
                }
            });

            els.langTrigger.addEventListener('click', function (e) {
                e.stopPropagation();
                state.langMenuOpen = !state.langMenuOpen;
                render();
            });

            for (var i = 0; i < els.langItems.length; i++) {
                (function (itemEl) {
                    itemEl.addEventListener('click', function (e) {
                        e.stopPropagation();
                        handleLanguageSelect(itemEl.getAttribute('data-lang'));
                    });
                })(els.langItems[i]);
            }

            rootEl.addEventListener('click', function () {
                if (state.langMenuOpen) {
                    state.langMenuOpen = false;
                    render();
                }
            });
        }

        function init() {
            buildDom();
            loadAuthConfig().then(function (cfg) {
                state.apiBaseUrl = cfg.apiBaseUrl || '';
                state.configReady = true;
                if (!state.apiBaseUrl) {
                    state.errorText = tr('authErrConfig');
                }
                render();
                if (state.apiBaseUrl) {
                    fetchNavConfig().then(function () {
                        render();
                    }).catch(function () {
                        // Offline at boot is tolerated; nav/config is retried on login.
                    });
                }
            });
        }

        return { init: init };
    }

    if (window.jQuery) {
        jQuery(document).ready(function () {
            createAuthGateController().init();
        });
    } else if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
            createAuthGateController().init();
        });
    } else {
        createAuthGateController().init();
    }
})();
