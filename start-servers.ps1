# Script PowerShell pour démarrer les serveurs NASCAR Rental
# Utilisation: .\start-servers.ps1

Write-Host "🚗 NASCAR Rental - Démarrage des serveurs" -ForegroundColor Cyan
Write-Host "=" * 50 -ForegroundColor Cyan

# Vérifier si Node.js est installé
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js détecté: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js n'est pas installé ou n'est pas dans le PATH" -ForegroundColor Red
    Write-Host "Veuillez installer Node.js depuis https://nodejs.org" -ForegroundColor Yellow
    exit 1
}

# Fonction pour démarrer le serveur backend
function Start-Backend {
    Write-Host "🔧 Démarrage du serveur backend..." -ForegroundColor Yellow
    Start-Process PowerShell -ArgumentList "-NoExit", "-Command", "cd server; npm run dev" -WindowStyle Normal
}

# Fonction pour démarrer le client React
function Start-Frontend {
    Write-Host "🌐 Démarrage du client React..." -ForegroundColor Yellow
    Start-Sleep -Seconds 3  # Attendre que le backend démarre
    Start-Process PowerShell -ArgumentList "-NoExit", "-Command", "cd client; npm start" -WindowStyle Normal
}

# Démarrer les serveurs
Write-Host "🚀 Lancement des serveurs..." -ForegroundColor Green

# Démarrer le backend
Start-Backend

# Démarrer le frontend
Start-Frontend

Write-Host ""
Write-Host "✅ Serveurs en cours de démarrage!" -ForegroundColor Green
Write-Host "📍 Backend: http://localhost:5000" -ForegroundColor Cyan
Write-Host "📍 Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "💡 Conseil: Attendez que les serveurs soient complètement démarrés avant d'utiliser l'application" -ForegroundColor Yellow
Write-Host ""
Write-Host "Pour arrêter les serveurs, fermez les fenêtres PowerShell ouvertes." -ForegroundColor Gray 