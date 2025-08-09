@echo off
echo Recherche des processus utilisant le port 5001...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5001') do (
    echo Arrêt du processus %%a
    taskkill /f /pid %%a
)
echo Démarrage du serveur...
npm run dev 