# Script de démarrage pour la démo de paiement NasCar
Write-Host "🚀 Démarrage de la démo de paiement NasCar..." -ForegroundColor Green

# Démarrer le serveur backend
Write-Host "📡 Démarrage du serveur backend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd server; npm start" -WindowStyle Normal

# Attendre un peu pour que le serveur démarre
Start-Sleep -Seconds 5

# Démarrer le client frontend
Write-Host "🌐 Démarrage du client frontend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd client; npm run dev" -WindowStyle Normal

Write-Host "✅ Démo de paiement démarrée!" -ForegroundColor Green
Write-Host "📱 Frontend: http://localhost:5173" -ForegroundColor Cyan
Write-Host "🔧 Backend: http://localhost:5000" -ForegroundColor Cyan
Write-Host ""
Write-Host "💡 Instructions:" -ForegroundColor White
Write-Host "1. Créez une réservation" -ForegroundColor White
Write-Host "2. Allez sur la page de paiement" -ForegroundColor White
Write-Host "3. Testez les différentes méthodes de paiement" -ForegroundColor White
Write-Host "4. PayPal fonctionne en mode démonstration" -ForegroundColor White
Write-Host ""
Write-Host "🔧 Commandes manuelles si le script ne fonctionne pas:" -ForegroundColor Yellow
Write-Host "Backend: cd server; npm start" -ForegroundColor Gray
Write-Host "Frontend: cd client; npm run dev" -ForegroundColor Gray 