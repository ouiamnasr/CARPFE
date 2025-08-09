@echo off
echo =============================================
echo    VERIFICATION DES CATEGORIES - CARPFE
echo =============================================
echo.

echo Verification de Node.js...
node --version
if %errorlevel% neq 0 (
    echo ERREUR: Node.js n'est pas installe ou n'est pas dans le PATH
    pause
    exit /b 1
)

echo.
echo Verification des categories et voitures...
echo.

node check-categories.js

echo.
echo =============================================
echo Verification terminee!
echo =============================================
pause 