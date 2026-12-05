/*
 * Copyright (C) Ascensio System SIA, 2009-2026
 *
 * This program is a free software product. You can redistribute it and/or
 * modify it under the terms of the GNU Affero General Public License (AGPL)
 * version 3 as published by the Free Software Foundation, together with the
 * additional terms provided in the LICENSE file.
 *
 * This program is distributed WITHOUT ANY WARRANTY; without even the implied
 * warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. For
 * details, see the GNU AGPL at: https://www.gnu.org/licenses/agpl-3.0.html
 *
 * You can contact Ascensio System SIA by email at info@onlyoffice.com
 * or by postal mail at 20A-6 Ernesta Birznieka-Upisha Street, Riga,
 * LV-1050, Latvia, European Union.
 *
 * The interactive user interfaces in modified versions of the Program
 * are required to display Appropriate Legal Notices in accordance with
 * Section 5 of the GNU AGPL version 3.
 *
 * No trademark rights are granted under this License.
 *
 * All non-code elements of the Product, including illustrations,
 * icon sets, and technical writing content, are licensed under the
 * Creative Commons Attribution-ShareAlike 4.0 International License:
 * https://creativecommons.org/licenses/by-sa/4.0/legalcode
 *
 * This license applies only to such non-code elements and does not
 * modify or replace the licensing terms applicable to the Program's
 * source code, which remains licensed under the GNU Affero General
 * Public License v3.
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

/*
 * SPDX-FileCopyrightText: Euro-Office contributors
 * SPDX-FileCopyrightText: Halo Business
 * Modified by Halo Business, see MODIFICATIONS.txt
 */

/*
    'about' panel
    controller + view
*/

+function(){ 'use strict'
    var ControllerAbout = function(args={}) {
        args.caption = 'About panel';
        this.action = "about";
    };

    ControllerAbout.prototype = Object.create(baseController.prototype);
    ControllerAbout.prototype.constructor = ControllerAbout;

    var ViewAbout = function(args) {
        var _lang = utils.Lang;

        args.tplPage = `<div class="action-panel ${args.action}"></div>`;
        args.itemcls = 'bottom extra';
        args.menu = '.main-column.tool-menu';
        args.field = '.main-column.col-center';
        // args.itemindex = 3;
        args.itemtext = _lang.actAbout;
        args.tplItem = 'nomenuitem';

        baseView.prototype.constructor.call(this, args);
    };

    // Filled at build time from web-apps/build/about-html.mjs, see Gruntfile.js
    const _about = /*__ABOUT_HTML__*/{buildInfo: '', legal: ''};

    // LGPL-2.1 section 6 and LGPL-3.0 section 4: the copyright notices of the
    // libraries next to ours, with where their licences are. macOS uses neither.
    const _lgplNotice = 'Uses Qt, &copy; The Qt Company Ltd., under the LGPL-3.0, and FFmpeg, &copy; the FFmpeg developers, ' +
                        'under the LGPL-2.1-or-later. Their licences are in 3DPARTYLICENSE, the offer of their source code in NOTICE, ' +
                        'both in the installation folder.';

    const version = function(commercial) {
        return commercial === true ? utils.Lang.strVersionCommercial : utils.Lang.strVersionCommunity;
    };

    ViewAbout.prototype = Object.create(baseView.prototype);
    ViewAbout.prototype.constructor = ViewAbout;
    ViewAbout.prototype.paneltemplate = function(args) {
        var _opts = args.opts;
        !!_opts.active && (_opts.edition = !!_opts.edition ? _opts.edition + ' ' + _opts.active : _opts.active);
        _opts.edition = !!_opts.edition ? `<div id="idx-ver-edition" class="about-field">${_opts.edition}</div>` : '';
        const strVersion = version(args.opts.commercial);

        let _ext_ver = '';
        if ( !!_opts.arch ) _ext_ver += _opts.arch;
        if ( !!_opts.pkg ) _ext_ver += ` ${_opts.pkg}`;
        if ( !!_ext_ver ) _opts.version += ` (${_ext_ver.trim()})`;

        var _lang = utils.Lang;
        let _html = `<div class="flexbox">
                        <div class="box-ver">
                            <section class="hbox">
                                <div id="idx-about-cut-logo" class="${_opts.logocls}">
                                    <svg class="ver-logo">
                                        <use id="idx-ver-logo--light" href="#idx-logo-light-eo" />
                                        <use id="idx-ver-logo--dark" href="#idx-logo-dark-eo" />
                                    </svg>
                                </div>
                                <div class="vbox">
                                    <p id="idx-about-appname">${_opts.appname}</p>
                                    <p id="idx-about-version"><span l10n>${strVersion}</span> ${_opts.version}${_about.buildInfo}</p>
                                </div>
                            </section><p></p>
                            <div class="separator"></div>
                            <div class="box-copyright">
                                <div id='id-features-available' l10n>${_lang.aboutProFeaturesAvailable}</div>
                                ${_opts.edition}
                                <div class="about-field"><a class="ver-changelog link" draggable='false' target="popup" href=${_opts.changelog} l10n>${_lang.aboutChangelog}</a></div>
                                <a class="ver-site link about-field" target="popup" href="${_opts.link}">${_opts.site}</a>
                                <div class="about-legal">${_about.legal}</div>
                                ${utils.isMacOS ? '' : `<div class="about-legal">${_lgplNotice}</div>`}
                            </div>                    
                        </div>`+
                        // '<div class="box-license flex-fill">'+
                        //   '<iframe id="framelicense" src="license.htm"></iframe>'+
                        // '</div>'+
                    '</div>';

        if (window.utils.inParams.osver == 'winxp' || /windows nt 5/i.test(navigator.appVersion)) {
            _html = _html.replace(' href=', ' xlink:href=');
        }

        return _html;
    };

    window.ControllerAbout = ControllerAbout;

    utils.fn.extend(ControllerAbout.prototype, (function() {
        let features = undefined;
        let action = null;

        let _on_features_avalable = function (params) {
            if ( !!this.view ) {
                let _label = $('#id-features-available', this.view.$body);
                if ( _label )
                    if ( !!params )
                        _label.show();
                    else _label.hide();
            }

            if ( !Array.isArray(params) ) params = [];
            sdk.execCommand('extra:features', JSON.stringify({available:params}));
        };

        const _on_native_message = function(cmd, param) {
            if (/app\:version/.test(cmd)) {
                let args = {action: this.action};
                try {
                    args.opts = JSON.parse( $('<div>').html(param).text() );
                } catch (e) {
                    delete args.opts;
                }

                if (args.opts) {
                    !args.opts.site && (args.opts.site = utils.skipUrlProtocol(args.opts.link));
                }

                if (!this.view) {
                    this.view = new ViewAbout(args);
                    this.view.args = args;
                    this.view.$menuitem && this.view.$menuitem.removeClass('extra');
                    this.view.$body = $(this.view.paneltemplate(args));
                    this.view.$dialog = new AboutDialog();
                } else {
                    if ( !!args.opts && !!args.opts.edition ) {
                        $('#idx-ver-edition', this.view.$body).html(args.opts.edition);
                    }
                }

                if ( args.opts ) {
                    this.view.$body.find('.ver-changelog')[!!args.opts.changelog?'show':'hide']();
                }

                if ( !!features && features.length )
                    _on_features_avalable.call(this, features);
            }
        };

        const onPanelShow = function(panel) {
            if (panel === this.action) {
                this.view.$dialog.show();
                this.view.$dialog.setBody(this.view.$body);
            }
        }

        return {
            init: function() {
                baseController.prototype.init.apply(this, arguments);

                window.sdk.on('on_native_message', _on_native_message.bind(this));

                if ( utils.brandCheck('onfeaturesavailable') ) {
                    features = sdk.GetLocalFeatures();
                    if ( !!features && features.length )
                        _on_features_avalable.call(this, features);

                    sdk.on('onfeaturesavailable', _on_features_avalable.bind(this));
                } else sdk.GetLocalFeatures = e => false;

                CommonEvents.on('panel:show', onPanelShow.bind(this));
                CommonEvents.on('lang:changed', () => {
                    if (this.view) {
                        this.view.$dialog.titleText = utils.Lang.actAbout;
                        $('#idx-about-version span', this.view.$body).text(version(this.view.args.opts.commercial));
                    }
                });

                return this;
            },
            onfeaturesavailable: _on_features_avalable
        }
    })());
}();

/*
*   controller definition
*/

// window.CommonEvents.on('main:ready', function(){
//     var p = new ControllerAbout({});
//     p.init();
// });
