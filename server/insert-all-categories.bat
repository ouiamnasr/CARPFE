@echo off
echo.
echo ========================================
echo   INSERTION DES CATEGORIES DE VEHICULES
echo ========================================
echo.
echo Ce script va insérer toutes les categories de vehicules
echo dans la base de donnees MongoDB.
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
echo Demarrage de l'insertion...
echo.

cd /d "%~dp0"
node insert-all-categories.js

echo.
echo Appuyez sur une touche pour fermer...
pause >nul 