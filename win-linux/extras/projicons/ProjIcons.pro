# SPDX-FileCopyrightText: Euro-Office contributors
# SPDX-FileCopyrightText: Halo Business
# Modified by Halo Business, see MODIFICATIONS.txt


DESTDIR = $$PWD
include(common.pri)

DEFINES += APP_ICON_PATH=\"./res/icons/desktopeditors.ico\"
DEFINES += APP_USER_MODEL_ID=\\\"HaloBusiness.HaloOffice.1\\\"
DEFINES += COPYRIGHT_YEAR=$${CURRENT_YEAR}
