# 🚗 NASCAR Rental - Guide Windows PowerShell

## 🚨 Correction Urgente - Boutons qui ne fonctionnent pas

### ✅ Problèmes corrigés
1. **Erreurs 404** - Routes manquantes ajoutées
2. **Commandes PowerShell** - Scripts adaptés pour Windows
3. **Gestion des erreurs** - Messages clairs au lieu de "[object Object]"
4. **Routes de téléchargement** - Route `/downloads` créée pour les contrats

## 🏃‍♂️ Démarrage Rapide

### Méthode 1: Script automatique (RECOMMANDÉ)
```powershell
# Ouvrir PowerShell en tant qu'administrateur
# Naviguer vers le dossier du projet
cd "C:\Users\ATLAS PRO ELECTRO\OneDrive\Bureau\carpfe\carpfe"

# Autoriser l'exécution de scripts (une seule fois)
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Lancer le script
.\start-servers.ps1
```

### Méthode 2: Démarrage manuel
```powershell
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend (nouveau terminal)
cd client
npm start
```

## 🔧 Diagnostic des Problèmes

### Vérifications essentielles
1. **Serveurs démarrés?**
   - Backend: http://localhost:5000
   - Frontend: http://localhost:3000

2. **Connexion utilisateur?**
   - Email: `admin@admin.com`
   - Mot de passe: `admin123`

3. **Console du navigateur ouverte?**
   - Appuyer sur `F12` pour voir les logs

### Routes corrigées
- ✅ `/mes-reservations` - Page des réservations utilisateur
- ✅ `/user/mes-reservations` - Alias pour compatibilité
- ✅ `/downloads/contracts/...` - Téléchargement des contrats
- ✅ `/dashboard` - Tableau de bord utilisateur

## 🧪 Test du Système

### Étapes de test
1. **Ouvrir** http://localhost:3000
2. **Se connecter** avec admin@admin.com / admin123
3. **Cliquer** sur "Nos Véhicules"
4. **Sélectionner** une voiture
5. **Cliquer** sur "Réserver"
6. **Remplir** le formulaire ou utiliser "🧪 Test Rapide"
7. **Cliquer** sur "Confirmer la réservation"

### Messages attendus dans la console
```
🔄 [SLICE] Appel createCompleteReservation avec données:
📦 [SLICE] Réponse reçue:
✅ [SLICE] Réservation créée avec succès:
```

## 🔥 Boutons de Diagnostic

En mode développement, vous verrez:
- **Page d'accueil**: Boutons de test rapide
- **Formulaire de réservation**: Bouton "🧪 Test Rapide"
- **Console**: Logs détaillés des opérations

## 🆘 Résolution des Erreurs

### Erreur 404 Not Found
- **Cause**: Route manquante ou serveur arrêté
- **Solution**: Vérifier que les serveurs sont démarrés
- **Test**: Aller sur http://localhost:5000 (doit afficher une réponse)

### "[object Object]" dans les alertes
- **Cause**: Erreur côté serveur non interceptée
- **Solution**: Regarder la console pour l'erreur exacte
- **Correction**: Appliquée dans le code Redux

### "Unexpected Application Error"
- **Cause**: Composant React non trouvé ou erreur de routage
- **Solution**: Vérifier l'URL et rafraîchir la page
- **Correction**: Routes ajoutées dans router.jsx

## 📞 Support d'Urgence

Si les problèmes persistent:

1. **Ouvrir la console** (F12) et copier TOUS les messages d'erreur
2. **Vérifier les URLs** dans la barre d'adresse
3. **Tester avec des données simples** avant les vraies réservations
4. **Redémarrer les serveurs** si nécessaire

## 🎯 Points de Contrôle

- [ ] Serveur backend démarré sur port 5000
- [ ] Client React démarré sur port 3000  
- [ ] Utilisateur connecté avec admin@admin.com
- [ ] Console F12 ouverte pour voir les logs
- [ ] Test avec le bouton "🧪 Test Rapide" fonctionne
- [ ] Réservation complète aboutit à une page de confirmation

**🚀 Les corrections sont appliquées ! Le système devrait maintenant fonctionner correctement.** 