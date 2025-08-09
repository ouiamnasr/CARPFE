@echo off
echo ========================================
echo    VERIFICATION DES BASES DE DONNEES
echo    CARPFE - NASCARRENTAL
echo ========================================
echo.

cd server
node verifier-bases-donnees.js

echo.
echo ========================================
echo    VERIFICATION TERMINEE
echo ========================================
pause 