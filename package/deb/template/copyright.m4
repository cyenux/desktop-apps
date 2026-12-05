dnl SPDX-FileCopyrightText: Euro-Office contributors
dnl SPDX-FileCopyrightText: Halo Business
dnl Modified by Halo Business, see MODIFICATIONS.txt
Format: https://www.debian.org/doc/packaging-manuals/copyright-format/1.0/
Upstream-Name: M4_PRODUCT_NAME
ifelse(M4_SUPPORT_URL,,,`Upstream-Contact: M4_SUPPORT_URL
')dnl
ifelse(M4_PUBLISHER_URL,,,`Source: M4_PUBLISHER_URL
')dnl

Files: *
Copyright: (c) Copyright Ascensio System SIA, 2009-M4_CURRENT_YEAR
           (c) Copyright Euro-Office contributors, M4_CONTRIBUTORS_YEARS
           (c) Copyright Halo Business, M4_CURRENT_YEAR
Comment: M4_PRODUCT_NAME (by M4_COMPANY_NAME) is a modified version based on
 Euro-Office and the original ONLYOFFICE software developed by Ascensio System
 SIA. M4_COMPANY_NAME is not affiliated with, endorsed by, or sponsored by
 Ascensio System SIA or Euro-Office. ONLYOFFICE is a trademark of Ascensio
 System SIA.
 .
 Bundled third-party components are listed with their licences in
 3DPARTYLICENSE, the Chromium components of the embedded browser (CEF) in
 LICENSES.chromium.html.
 .
 The changes Euro-Office contributors and Halo Business made to the original
 software are listed in MODIFICATIONS.txt, installed next to NOTICE.
License: AGPL-3.0-only

Files: *.gif *.ico *.jpg *.png *.svg
Copyright: Ascensio System SIA, with modifications by Euro-Office contributors and Halo Business
Comment: Images of bundled third-party components keep their own licences,
 see 3DPARTYLICENSE.
License: CC-BY-SA-4.0

Files: */fonts/* */dictionaries/*
Copyright: various, see accompanying licence files
License: other
 Fonts and dictionaries are third-party works under their own licences,
 including fonts licensed under the SIL Open Font License 1.1 (OFL-1.1).
 Where present, the licence files are installed next to them in
 fonts/ and dictionaries/.

Files: */icons/hicolor/*/apps/M4_DESKTOPEDITORS_EXEC.png
Copyright: Halo Business
Comment: The M4_PRODUCT_NAME logos, app icons and splash screen, also the
 ones built into the application and its start page. They are not Ascensio's
 CC BY-SA images.
License: AGPL-3.0-only
