@echo off
echo.
echo ========================================
echo   INSERTION CATEGORIES VIA L'API
echo ========================================
echo.
echo Ce script va insérer toutes les categories de vehicules
echo via l'API REST de l'application.
echo.
echo Prerequis:
echo - Serveur backend demarre sur le port 5001
echo - Compte admin disponible (admin@nascar.com)
echo - Package axios installe
echo.
echo Categories qui seront ajoutees:
echo - Voitures particulieres (Citadine, Berline, etc.)
echo - Vehicules utilitaires (SUV, Pick-up, etc.)
echo - Voitures ecologiques (Hybride, Electrique)
echo - Voitures speciales (Sport, Luxe, etc.)
echo - Vehicules collectifs et professionnels
echo - Categories techniques (Transmission, Carburant)
echo.
pause
echo.
echo Demarrage de l'insertion via l'API...
echo.

cd /d "%~dp0"

REM Verifier si axios est installe
npm list axios >nul 2>&1
if %errorlevel% neq 0 (
    echo Installation d'axios...
    npm install axios
)

REM Executer le script
node insert-categories-via-api.js

echo.
echo Appuyez sur une touche pour fermer...
pause >nul 