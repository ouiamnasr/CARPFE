@echo off
echo =============================================
echo    AJOUT DE VOITURES AVEC PHOTOS - CARPFE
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
echo Ajout des voitures avec leurs photos...
echo.

node add-cars-with-photos.js

echo.
echo =============================================
echo Voitures ajoutees avec succes!
echo =============================================
pause 