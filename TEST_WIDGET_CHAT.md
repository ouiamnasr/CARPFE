# 🧪 Test du Widget de Chat

## ✅ **Test Simple**

### **1. Vérifier que les serveurs tournent**
```powershell
# Vérifier le backend
curl http://localhost:3000

# Vérifier le frontend
curl http://localhost:5173
```

### **2. Ouvrir l'application**
1. **Allez** sur : `http://localhost:5173`
2. **Connectez-vous** avec : `admin@admin.com` / `admin123`

### **3. Chercher le bouton de chat**

#### **Où chercher :**
- **En bas à droite** de l'écran
- **Bouton rond bleu** avec icône de chat
- **Taille** : 60x60 pixels
- **Couleur** : Bleu (#1976d2)

#### **Ce que vous devriez voir :**
- ✅ **Bouton flottant** en bas à droite
- ✅ **Icône de chat** blanche
- ✅ **Badge rouge** (même vide)
- ✅ **Bouton cliquable**

### **4. Si vous ne voyez pas le bouton**

#### **Vérification 1 : Console du navigateur**
1. **Appuyez** sur **F12**
2. **Allez** dans l'onglet "Console"
3. **Cherchez** le message : `"ChatWidget rendered, isAdmin: true"`
4. **Vérifiez** s'il y a des erreurs en rouge

#### **Vérification 2 : Recharger la page**
1. **Appuyez** sur **F5** pour recharger
2. **Vérifiez** que vous êtes toujours connecté
3. **Cherchez** à nouveau le bouton

#### **Vérification 3 : Vider le cache**
1. **Appuyez** sur **Ctrl + Shift + R**
2. **Reconnectez-vous**
3. **Cherchez** le bouton

### **5. Test du clic**

Si vous voyez le bouton :
1. **Cliquez** dessus
2. **Vous devriez voir** une fenêtre de chat s'ouvrir
3. **Le titre** devrait être "Messages Admin"

## 🔧 **Dépannage**

### **Si le bouton n'apparaît pas :**
1. **Vérifiez** que vous êtes connecté
2. **Vérifiez** les erreurs dans la console (F12)
3. **Redémarrez** les serveurs si nécessaire

### **Si le bouton apparaît mais ne fonctionne pas :**
1. **Vérifiez** que le backend répond
2. **Vérifiez** les erreurs dans la console
3. **Testez** avec un autre navigateur

## 📱 **Capture d'écran attendue**

Le bouton devrait ressembler à :
- **Forme** : Cercle bleu
- **Position** : Bas droite
- **Taille** : 60x60 pixels
- **Icône** : Chat blanc
- **Badge** : Rouge (même vide)

---

**Status** : Le widget est configuré pour s'afficher. Si vous ne le voyez pas, c'est probablement un problème de cache ou de serveur. 