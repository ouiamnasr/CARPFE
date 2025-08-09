# Configuration Email Confirmation CarPFE
# PowerShell Script

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  CONFIGURATION EMAIL CONFIRMATION CARPFE" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "📧 Configuration de l'envoi d'email de confirmation..." -ForegroundColor Yellow
Write-Host ""

# Vérifier si le fichier .env existe
$envFile = "server\.env"
if (Test-Path $envFile) {
    Write-Host "✅ Fichier .env trouvé" -ForegroundColor Green
} else {
    Write-Host "❌ Fichier .env non trouvé" -ForegroundColor Red
    Write-Host "📝 Création du fichier .env..." -ForegroundColor Yellow
    
    $envContent = @"
# Configuration Email SMTP pour CarPFE
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_ENABLED=true

# Configuration SMS (optionnel)
SMS_ENABLED=false
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=your_phone_number

# Configuration de l'environnement
NODE_ENV=development

# URL du frontend
FRONTEND_URL=http://localhost:5173
"@
    
    Set-Content -Path $envFile -Value $envContent
    Write-Host "✅ Fichier .env créé" -ForegroundColor Green
}

Write-Host ""
Write-Host "🔧 Instructions pour configurer Gmail :" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Allez sur https://myaccount.google.com/security" -ForegroundColor White
Write-Host "2. Activez l'authentification à 2 facteurs" -ForegroundColor White
Write-Host "3. Générez un mot de passe d'application pour 'Mail'" -ForegroundColor White
Write-Host "4. Modifiez le fichier .env avec vos informations" -ForegroundColor White
Write-Host ""

Write-Host "📋 Fonctionnalités disponibles :" -ForegroundColor Green
Write-Host "   ✅ Email de confirmation automatique" -ForegroundColor White
Write-Host "   ✅ Contrat de location en pièce jointe" -ForegroundColor White
Write-Host "   ✅ Template HTML moderne et responsive" -ForegroundColor White
Write-Host "   ✅ Support du 2ème conducteur" -ForegroundColor White
Write-Host "   ✅ Notifications SMS (optionnel)" -ForegroundColor White
Write-Host ""

Write-Host "🧪 Pour tester l'envoi d'email :" -ForegroundColor Yellow
Write-Host "   cd server" -ForegroundColor White
Write-Host "   node test-email-contract.js" -ForegroundColor White
Write-Host ""

Write-Host "📧 Le système d'email est déjà implémenté et fonctionnel !" -ForegroundColor Green
Write-Host ""

# Demander si l'utilisateur veut tester maintenant
$testNow = Read-Host "Voulez-vous tester l'envoi d'email maintenant ? (o/n)"
if ($testNow -eq "o" -or $testNow -eq "O") {
    Write-Host ""
    Write-Host "🚀 Lancement du test d'email..." -ForegroundColor Yellow
    Set-Location server
    node test-email-contract.js
} else {
    Write-Host ""
    Write-Host "✅ Configuration terminée !" -ForegroundColor Green
    Write-Host "📧 L'email de confirmation sera envoyé automatiquement lors de la création d'une réservation." -ForegroundColor White
}

Write-Host ""
Write-Host "Appuyez sur une touche pour continuer..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown") 