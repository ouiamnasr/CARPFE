@echo off
echo =============================================
echo    INSERTION DES CATEGORIES - CARPFE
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
echo Demarrage de l'insertion des categories...
echo.

node insert-categories.js

echo.
echo =============================================
echo Operation terminee!
echo =============================================
pause 