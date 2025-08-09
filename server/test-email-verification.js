const mongoose = require('mongoose');
const User = require('./src/models/User');
const notificationService = require('./services/notificationService');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/carpfe';

async function testEmailVerification() {
  try {
    console.log('🔌 Connexion à MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connecté à MongoDB');

    // Créer un utilisateur de test
    const testUserData = {
      firstName: 'Test',
      lastName: 'Verification',
      email: 'test.verification@example.com',
      password: 'password123',
      phoneNumber: '+33123456789',
      address: '123 Test Street, Paris',
      role: 'client'
    };

    console.log('🧪 Test d\'envoi d\'email de vérification...');
    
    // Simuler l'inscription
    const user = await User.create(testUserData);
    console.log('✅ Utilisateur créé:', user.email);

    // Générer un token de vérification
    const verificationToken = user.generateEmailVerificationToken();
    await user.save();
    console.log('✅ Token de vérification généré:', verificationToken);

    // Envoyer l'email de vérification
    console.log('📧 Envoi de l\'email de vérification...');
    
    await notificationService.sendEmailVerification(user.email, {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email
    }, verificationToken);

    console.log('✅ Email de vérification envoyé avec succès!');
    console.log('📧 Vérifiez votre boîte email pour voir l\'email de vérification.');
    console.log('🔗 Lien de vérification:', `http://localhost:5173/verify-email?token=${verificationToken}`);

    // Tester la vérification
    console.log('\n🧪 Test de vérification du token...');
    const isValid = user.verifyEmailToken(verificationToken);
    console.log('✅ Token valide:', isValid);

    if (isValid) {
      await user.save();
      console.log('✅ Email marqué comme vérifié');
    }

    console.log('\n🧪 Test terminé avec succès!');

    // Nettoyer l'utilisateur de test
    await User.findByIdAndDelete(user._id);
    console.log('🧹 Utilisateur de test supprimé');

  } catch (error) {
    console.error('❌ Erreur lors du test:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Déconnecté de MongoDB');
  }
}

// Configuration pour le mode développement
if (process.env.NODE_ENV !== 'production') {
  console.log('🔧 Mode développement: Email sera simulé');
  console.log('📧 Pour tester avec un vrai email, configurez les variables d\'environnement:');
  console.log('  - EMAIL_USER=your_email@gmail.com');
  console.log('  - EMAIL_PASS=your_app_password');
  console.log('  - EMAIL_HOST=smtp.gmail.com');
  console.log('  - EMAIL_PORT=587');
}

testEmailVerification(); 