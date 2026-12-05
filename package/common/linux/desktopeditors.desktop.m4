include(defines.m4)dnl
[Desktop Entry]
Version=1.0
Name=_NAME
GenericName=_GENERICNAME
Comment=_COMMENT
Type=Application
Exec=/usr/bin/M4_DESKTOPEDITORS_EXEC %U
Terminal=false
Icon=M4_DESKTOPEDITORS_EXEC
Keywords=Text;Document;OpenDocument Text;Microsoft Word;Microsoft Works;odt;doc;docx;rtf;
Categories=Office;WordProcessor;Spreadsheet;Presentation;
MimeType=dnl
application/msword;dnl
application/msword-template;dnl
application/vnd.ms-word.document.macroEnabled.12;dnl
application/vnd.ms-word.template.macroEnabled.12;dnl
application/vnd.ms-xpsdocument;dnl
application/vnd.ms-excel;dnl
application/vnd.ms-excel.sheet.macroEnabled.12;dnl
application/vnd.ms-excel.sheet.binary.macroEnabled.12;dnl
application/vnd.ms-excel.template.macroEnabled.12;dnl
application/vnd.ms-powerpoint;dnl
application/vnd.ms-powerpoint.presentation.macroEnabled.12;dnl
application/vnd.ms-powerpoint.slideshow.macroEnabled.12;dnl
application/vnd.ms-powerpoint.template.macroEnabled.12;dnl
application/vnd.ms-visio.drawing.main+xml;dnl
application/vnd.ms-visio.drawing.macroEnabled.main+xml;dnl
application/vnd.ms-visio.stencil.main+xml;dnl
application/vnd.ms-visio.stencil.macroEnabled.main+xml;dnl
application/vnd.ms-visio.template.main+xml;dnl
application/vnd.ms-visio.template.macroEnabled.main+xml;dnl
application/vnd.openxmlformats-officedocument.wordprocessingml.document;dnl
application/vnd.openxmlformats-officedocument.wordprocessingml.template;dnl
application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;dnl
application/vnd.openxmlformats-officedocument.spreadsheetml.template;dnl
application/vnd.openxmlformats-officedocument.presentationml.presentation;dnl
application/vnd.openxmlformats-officedocument.presentationml.slideshow;dnl
application/vnd.openxmlformats-officedocument.presentationml.template;dnl
application/vnd.apple.pages;dnl
application/vnd.apple.numbers;dnl
application/vnd.apple.keynote;dnl
application/vnd.oasis.opendocument.text;dnl
application/vnd.oasis.opendocument.text-flat-xml;dnl
application/vnd.oasis.opendocument.text-template;dnl
application/vnd.oasis.opendocument.spreadsheet;dnl
application/vnd.oasis.opendocument.spreadsheet-flat-xml;dnl
application/vnd.oasis.opendocument.spreadsheet-template;dnl
application/vnd.oasis.opendocument.presentation;dnl
application/vnd.oasis.opendocument.presentation-flat-xml;dnl
application/vnd.oasis.opendocument.presentation-template;dnl
application/vnd.oasis.opendocument.graphics;dnl
application/vnd.sun.xml.writer;dnl
application/vnd.sun.xml.writer.template;dnl
application/vnd.sun.xml.calc;dnl
application/vnd.sun.xml.impress;dnl
application/wps-office.wps;dnl
application/wps-office.wpt;dnl
application/wps-office.et;dnl
application/wps-office.ett;dnl
application/wps-office.dps;dnl
application/wps-office.dpt;dnl
application/x-hwp;dnl
application/epub+zip;dnl
application/oxps;dnl
application/pdf;dnl
application/rtf;dnl
application/x-fictionbook+xml;dnl
image/vnd.djvu;dnl
text/csv;dnl
text/markdown;dnl
text/plain;dnl
text/tab-separated-values;dnl
x-scheme-handler/M4_SCHEME_HANDLER;
Actions=NewDocument;NewSpreadsheet;NewPresentation;NewForm;
StartupWMClass=_WM_CLASS

[Desktop Action NewDocument]
Name=_NEW_WORD
Name[id]=_NEW_WORD_id
Exec=/usr/bin/M4_DESKTOPEDITORS_EXEC --new:word

[Desktop Action NewSpreadsheet]
Name=_NEW_CELL
Name[id]=_NEW_CELL_id
Exec=/usr/bin/M4_DESKTOPEDITORS_EXEC --new:cell

[Desktop Action NewPresentation]
Name=_NEW_SLIDE
Name[id]=_NEW_SLIDE_id
Exec=/usr/bin/M4_DESKTOPEDITORS_EXEC --new:slide

[Desktop Action NewForm]
Name=_NEW_FORM
Name[id]=_NEW_FORM_id
Exec=/usr/bin/M4_DESKTOPEDITORS_EXEC --new:form
