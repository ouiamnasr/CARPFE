const fs = require('fs');
const path = require('path');

const envContent = `# Configuration MongoDB
MONGODB_URI=mongodb://localhost:27017/carpfe

# Configuration JWT
JWT_SECRET=carpfe_jwt_secret_key_dev_2024
JWT_EXPIRES_IN=7d

# Configuration serveur
NODE_ENV=production
PORT=5001
CLIENT_URL=http://localhost:5173
DEVELOPMENT_MODE=false

# Configuration Stripe (optionnel)
STRIPE_SECRET_KEY=your_stripe_secret_key

# Configuration PayPal (Sandbox)
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
PAYPAL_MODE=sandbox

# Configuration Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email_username
EMAIL_PASS=your_email_password
EMAIL_ENABLED=true

# Configuration SMS (optionnel)
SMS_ENABLED=false
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=your_phone_number

# URL du frontend
FRONTEND_URL=http://localhost:5173
`;

const envPath = path.join(__dirname, '.env');

try {
  fs.writeFileSync(envPath, envContent);
  console.log('✅ Fichier .env créé avec succès !');
  console.log('📁 Emplacement:', envPath);
  console.log('');
  console.log('📧 Configuration email:');
  console.log('  - EMAIL_HOST: smtp.gmail.com');
  console.log('  - EMAIL_PORT: 587');
  console.log('  - EMAIL_USER: ouiamnsr@gmail.com');
  console.log('  - EMAIL_PASS: [configuré]');
  console.log('  - NODE_ENV: production');
  console.log('');
  console.log('🚀 Vous pouvez maintenant tester l\'email:');
  console.log('   node test-email-quick.js');
} catch (error) {
  console.error('❌ Erreur lors de la création du fichier .env:', error.message);
} 