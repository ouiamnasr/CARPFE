// Utiliser l'URL de base pour les images
// VERSION 2.1 - Normalise l'URL de base pour éviter le suffixe /api
const RAW_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
// Si VITE_API_URL contient /api à la fin, on le retire pour les fichiers statiques
const IMAGE_BASE_URL = RAW_BASE_URL.replace(/\/?api\/?$/, '');

const getImageUrl = (imageUrl) => {
  console.log('🔍 [IMAGE-UTILS] Input:', imageUrl);

  // Accepter différents formats: string | { url } | [string|{url}, ...]
  let input = imageUrl;
  if (Array.isArray(input)) {
    input = input[0];
  }
  if (input && typeof input === 'object' && typeof input.url === 'string') {
    input = input.url;
  }

  // Vérifier si input existe et est une chaîne de caractères
  if (!input || typeof input !== 'string' || input.trim() === '') {
    console.log('❌ [IMAGE-UTILS] URL invalide, retour placeholder');
    return '/placeholder-car.svg';
  }

  // Nettoyer l'URL
  const cleanImageUrl = input.trim();
  
  // Si c'est le placeholder, le retourner directement
  if (cleanImageUrl === '/placeholder-car.svg' || cleanImageUrl === 'placeholder-car.svg') {
    return '/placeholder-car.svg';
  }
  
  // Si c'est déjà une URL complète (Cloudinary ou autre service externe)
  if (cleanImageUrl.startsWith('http://') || cleanImageUrl.startsWith('https://')) {
    console.log('✅ [IMAGE-UTILS] URL complète:', cleanImageUrl);
    return cleanImageUrl;
  }
  
  // Cas spécifique: certaines données stockent encore des chemins en /api/uploads/
  if (cleanImageUrl.startsWith('/api/uploads/')) {
    const correctedPath = cleanImageUrl.replace('/api/uploads/', '/uploads/');
    const fullUrl = `${IMAGE_BASE_URL}${correctedPath}`;
    console.log('🔧 [IMAGE-UTILS] Correction /api/uploads ->', fullUrl);
    return fullUrl;
  }

  // Si c'est un chemin relatif vers uploads/
  if (cleanImageUrl.startsWith('/uploads/') || cleanImageUrl.startsWith('uploads/')) {
    const cleanPath = cleanImageUrl.startsWith('/') ? cleanImageUrl : `/${cleanImageUrl}`;
    // Construire l'URL sans /api/ pour les images
    const fullUrl = `${IMAGE_BASE_URL}${cleanPath}`;
    console.log('✅ [IMAGE-UTILS] URL uploads:', fullUrl);
    return fullUrl;
  }
  
  // Si c'est juste un nom de fichier (probablement dans uploads/)
  if (!cleanImageUrl.startsWith('/')) {
    const fullUrl = `${IMAGE_BASE_URL}/uploads/${cleanImageUrl}`;
    console.log('✅ [IMAGE-UTILS] URL fichier simple:', fullUrl);
    return fullUrl;
  }
  
  // Pour tous les autres cas, construire l'URL complète
  const fullUrl = `${IMAGE_BASE_URL}${cleanImageUrl}`;
  console.log('✅ [IMAGE-UTILS] URL par défaut:', fullUrl);
  return fullUrl;
};

// Fonction pour générer des images de test fiables
const getTestImageUrl = (car) => {
  if (!car) return '/placeholder-car.svg';
  
  const brand = car.brand || 'Car';
  const model = car.model || 'Model';
  const text = `${brand} ${model}`;
  
  // Utiliser une image de test basée sur la marque avec des couleurs différentes
  const colors = [
    '6366f1', // Indigo
    '8b5cf6', // Violet
    'ec4899', // Pink
    'f97316', // Orange
    '10b981', // Emerald
    '06b6d4', // Cyan
    'f59e0b', // Amber
    'ef4444'  // Red
  ];
  
  const colorIndex = (brand + model).length % colors.length;
  const color = colors[colorIndex];
  
  return `https://via.placeholder.com/400x300/${color}/ffffff?text=${encodeURIComponent(text)}`;
};

// Fonction de test pour diagnostiquer les problèmes d'images
const testImageUrl = (imageUrl) => {
  const url = getImageUrl(imageUrl);
  console.log('🧪 [IMAGE-TEST] URL testée:', url);
  
  // Tester si l'URL est valide
  try {
    new URL(url);
    console.log('✅ [IMAGE-TEST] URL valide');
    return url;
  } catch (error) {
    console.log('❌ [IMAGE-TEST] URL invalide:', error.message);
    return '/placeholder-car.svg';
  }
};

export { getImageUrl, getTestImageUrl, testImageUrl }; 