; Modified by ShareMyMemo (2026): keep shortcut icons on the new ShareMyMemo icon.
;
; Tauri includes this file before PRODUCTNAME / MAINBINARYNAME / BUNDLEID are defined,
; so those defines may only appear inside hook macros (expanded later in the install
; section). Runtime paths use $INSTDIR / $DESKTOP / $SMPROGRAMS.
;
; Tauri's own CreateOrUpdate*Shortcut functions point the shortcut at the exe without an
; explicit icon and are skipped when updating an existing installation. Windows then
; keeps showing the old cached icon. After installing, point existing shortcuts at the
; bundled icons\icon.ico explicitly and ask Explorer to refresh its icon cache.

!macro NSIS_HOOK_POSTINSTALL
  ${If} ${FileExists} "$INSTDIR\icons\icon.ico"
    ${If} ${FileExists} "$DESKTOP\${PRODUCTNAME}.lnk"
      CreateShortcut "$DESKTOP\${PRODUCTNAME}.lnk" "$INSTDIR\${MAINBINARYNAME}.exe" "" "$INSTDIR\icons\icon.ico" 0
      !insertmacro SetLnkAppUserModelId "$DESKTOP\${PRODUCTNAME}.lnk"
    ${EndIf}
    ${If} ${FileExists} "$SMPROGRAMS\$AppStartMenuFolder\${PRODUCTNAME}.lnk"
      CreateShortcut "$SMPROGRAMS\$AppStartMenuFolder\${PRODUCTNAME}.lnk" "$INSTDIR\${MAINBINARYNAME}.exe" "" "$INSTDIR\icons\icon.ico" 0
      !insertmacro SetLnkAppUserModelId "$SMPROGRAMS\$AppStartMenuFolder\${PRODUCTNAME}.lnk"
    ${ElseIf} ${FileExists} "$SMPROGRAMS\${PRODUCTNAME}.lnk"
      CreateShortcut "$SMPROGRAMS\${PRODUCTNAME}.lnk" "$INSTDIR\${MAINBINARYNAME}.exe" "" "$INSTDIR\icons\icon.ico" 0
      !insertmacro SetLnkAppUserModelId "$SMPROGRAMS\${PRODUCTNAME}.lnk"
    ${EndIf}
  ${EndIf}

  ; Drop Explorer's cached icons so desktop / Start menu update immediately.
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
  nsExec::ExecToLog '"$SYSDIR\ie4uinit.exe" -show'
  Pop $0
!macroend
