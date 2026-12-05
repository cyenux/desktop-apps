#!/bin/sh
dnl SPDX-FileCopyrightText: Euro-Office contributors
dnl SPDX-FileCopyrightText: Halo Business
dnl Modified by Halo Business, see MODIFICATIONS.txt
include(defines.m4)dnl

copy_templates() {
  TEMPLATE_LANG="default"
  NEW_DOCX="_NEW_WORD"
  NEW_XLSX="_NEW_CELL"
  NEW_PPTX="_NEW_SLIDE"
  NEW_PDFF="_NEW_FORM"
  case $LANG in
    en_US* )
      TEMPLATE_LANG="en-US"
      ;;
    id_* )
      TEMPLATE_LANG="id-ID"
      NEW_DOCX="_NEW_WORD_id"
      NEW_XLSX="_NEW_CELL_id"
      NEW_PPTX="_NEW_SLIDE_id"
      NEW_PDFF="_NEW_FORM_id"
      ;;
  esac
  SOURCE_DIR="/opt/M4_DESKTOPEDITORS_PREFIX/converter/empty/$TEMPLATE_LANG"

  if command -v xdg-user-dir &> /dev/null; then
    XDG_TEMPLATES_DIR=$(xdg-user-dir TEMPLATES)
  else
    echo "xdg-user-dir not installed"
    exit 1
  fi

  mkdir -pv "$XDG_TEMPLATES_DIR"
  cp -fv "$SOURCE_DIR/new.docx" "$XDG_TEMPLATES_DIR/$NEW_DOCX.docx"
  cp -fv "$SOURCE_DIR/new.xlsx" "$XDG_TEMPLATES_DIR/$NEW_XLSX.xlsx"
  cp -fv "$SOURCE_DIR/new.pptx" "$XDG_TEMPLATES_DIR/$NEW_PPTX.pptx"
  cp -fv "$SOURCE_DIR/new.pdf" "$XDG_TEMPLATES_DIR/$NEW_PDFF.pdf"

  exit 0
}

for arg in "$@"; do
  if [ "$arg" = "--new-document-templates" ]; then
    copy_templates
  fi
done

APP_PATH=/opt/M4_DESKTOPEDITORS_PREFIX
export LD_LIBRARY_PATH=$APP_PATH:$APP_PATH/converter${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}
export LD_PRELOAD=$APP_PATH/libcef.so
exec $APP_PATH/DesktopEditors "$@"
