@echo off
chcp 65001 > nul
setlocal

REM ps1の置き場所を変えたら、次の行を書き換えてください
set "PS1_PATH=C:\setup-mm-pathkicker.ps1"

echo Path Kicker セットアップ
echo.

if not exist "%PS1_PATH%" (
    echo [エラー] 次のファイルが見つかりません。
    echo   %PS1_PATH%
    echo.
    pause
    exit /b 1
)

powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%PS1_PATH%"
if errorlevel 1 (
    echo.
    echo [エラー] セットアップできませんでした。
    echo 上に出ているメッセージを管理者に伝えてください。
    echo.
    pause
    exit /b 1
)

echo.
echo [完了] Mattermostの「設定」の「Path Kicker」で、ボタンを「表示する」にしてください。
echo.
pause
