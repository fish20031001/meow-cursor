; 更新或移除時，直接把執行中的喵標關掉，不必問
!macro customCheckAppRunning
  ClearErrors
  FileOpen $R0 "$APPDATA\Meow Cursor\installer-quit.request" w
  ${IfNot} ${Errors}
    FileClose $R0
    Sleep 3000
    Delete "$APPDATA\Meow Cursor\installer-quit.request"
  ${EndIf}
  nsExec::Exec `"$SYSDIR\taskkill.exe" /F /T /IM "${APP_EXECUTABLE_FILENAME}"`
  Pop $R0
  Sleep 500
!macroend
