; SPDX-FileCopyrightText: Euro-Office contributors
; SPDX-FileCopyrightText: Halo Business
; Modified by Halo Business, see MODIFICATIONS.txt

; -- Halo Office Desktop Editors Defines --

#define sCompanyName                    "Halo Business"
#define sIntCompanyName                 sCompanyName
#define sProductName                    "Halo Office"
#define sIntProductName                 "Halo Office"
#define sAppName                        str(sProductName)
#define sPackageName                    "Halo-Office"
#define sAppPublisher                   "Halo Business"
#define sAppPublisherURL                ""
#define sAppSupportURL                  ""
#define sAppCopyright                   str("© Ascensio System SIA, Euro-Office contributors, Halo Business " + GetDateTimeString("yyyy",,) + ". All rights reserved.")
#define sAppIconName                    "Halo Office"
#define sOldAppIconName                 "Halo Office"
#define sAppProtocol                    'halo-office'

#define APP_PATH                        str(sIntCompanyName + "\" + sIntProductName)
#define UPD_PATH                        "HaloOfficeUpdates"
#define APP_REG_PATH                    str("Software\" + APP_PATH)
#define APP_REG_UNINST_KEY              str(sCompanyName + " " + sProductName)
#define APP_USER_MODEL_ID               "HaloBusiness.HaloOffice.1"
#define APP_MUTEX_NAME                  "HaloBusiness-HaloOffice"
#define APPWND_CLASS_NAME               "HaloOfficeWindowClass"

#define iconsExe                        "DesktopEditors.exe"
#define NAME_EXE_OUT                    "editors.exe"

#define ASSC_APP_NAME                   "Halo Office"
#define ASCC_REG_PREFIX                 "HaloOffice"
#define ASCC_REG_REGISTERED_APP_NAME    "Halo Office"
#define ASSOC_PROG_ID                   "HaloOffice.Editors"
#define ASSOC_APP_FRIENDLY_NAME         "Halo Office"
