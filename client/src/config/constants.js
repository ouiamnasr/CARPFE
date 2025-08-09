export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
export const UPLOADS_URL = import.meta.env.VITE_UPLOADS_URL || 'http://localhost:5001/uploads';

export const formatImageUrl = (filename) => {
  if (!filename) return '';
  if (filename.startsWith('http')) return filename;
  return `${UPLOADS_URL}/${filename}`;
};

// Liste complète des nationalités
export const NATIONALITIES = [
  { value: 'Afghane', label: 'Afghane', country: 'Afghanistan', phoneCode: '+93' },
  { value: 'Albanaise', label: 'Albanaise', country: 'Albanie', phoneCode: '+355' },
  { value: 'Algérienne', label: 'Algérienne', country: 'Algérie', phoneCode: '+213' },
  { value: 'Allemande', label: 'Allemande', country: 'Allemagne', phoneCode: '+49' },
  { value: 'Américaine', label: 'Américaine', country: 'États-Unis', phoneCode: '+1' },
  { value: 'Andorrane', label: 'Andorrane', country: 'Andorre', phoneCode: '+376' },
  { value: 'Angolaise', label: 'Angolaise', country: 'Angola', phoneCode: '+244' },
  { value: 'Argentine', label: 'Argentine', country: 'Argentine', phoneCode: '+54' },
  { value: 'Arménienne', label: 'Arménienne', country: 'Arménie', phoneCode: '+374' },
  { value: 'Australienne', label: 'Australienne', country: 'Australie', phoneCode: '+61' },
  { value: 'Autrichienne', label: 'Autrichienne', country: 'Autriche', phoneCode: '+43' },
  { value: 'Azerbaïdjanaise', label: 'Azerbaïdjanaise', country: 'Azerbaïdjan', phoneCode: '+994' },
  { value: 'Bahreïnienne', label: 'Bahreïnienne', country: 'Bahreïn', phoneCode: '+973' },
  { value: 'Bangladaise', label: 'Bangladaise', country: 'Bangladesh', phoneCode: '+880' },
  { value: 'Belge', label: 'Belge', country: 'Belgique', phoneCode: '+32' },
  { value: 'Béninoise', label: 'Béninoise', country: 'Bénin', phoneCode: '+229' },
  { value: 'Bhoutanaise', label: 'Bhoutanaise', country: 'Bhoutan', phoneCode: '+975' },
  { value: 'Biélorusse', label: 'Biélorusse', country: 'Biélorussie', phoneCode: '+375' },
  { value: 'Birmane', label: 'Birmane', country: 'Birmanie', phoneCode: '+95' },
  { value: 'Bolivienne', label: 'Bolivienne', country: 'Bolivie', phoneCode: '+591' },
  { value: 'Bosniaque', label: 'Bosniaque', country: 'Bosnie-Herzégovine', phoneCode: '+387' },
  { value: 'Botswanaise', label: 'Botswanaise', country: 'Botswana', phoneCode: '+267' },
  { value: 'Brésilienne', label: 'Brésilienne', country: 'Brésil', phoneCode: '+55' },
  { value: 'Britannique', label: 'Britannique', country: 'Royaume-Uni', phoneCode: '+44' },
  { value: 'Bulgarie', label: 'Bulgarie', country: 'Bulgarie', phoneCode: '+359' },
  { value: 'Burkinabé', label: 'Burkinabé', country: 'Burkina Faso', phoneCode: '+226' },
  { value: 'Burundaise', label: 'Burundaise', country: 'Burundi', phoneCode: '+257' },
  { value: 'Cambodgienne', label: 'Cambodgienne', country: 'Cambodge', phoneCode: '+855' },
  { value: 'Camerounaise', label: 'Camerounaise', country: 'Cameroun', phoneCode: '+237' },
  { value: 'Canadienne', label: 'Canadienne', country: 'Canada', phoneCode: '+1' },
  { value: 'Cap-Verdienne', label: 'Cap-Verdienne', country: 'Cap-Vert', phoneCode: '+238' },
  { value: 'Centrafricaine', label: 'Centrafricaine', country: 'République centrafricaine', phoneCode: '+236' },
  { value: 'Chilienne', label: 'Chilienne', country: 'Chili', phoneCode: '+56' },
  { value: 'Chinoise', label: 'Chinoise', country: 'Chine', phoneCode: '+86' },
  { value: 'Chypriote', label: 'Chypriote', country: 'Chypre', phoneCode: '+357' },
  { value: 'Colombienne', label: 'Colombienne', country: 'Colombie', phoneCode: '+57' },
  { value: 'Comorienne', label: 'Comorienne', country: 'Comores', phoneCode: '+269' },
  { value: 'Congolaise', label: 'Congolaise', country: 'Congo', phoneCode: '+242' },
  { value: 'Coréenne', label: 'Coréenne', country: 'Corée du Sud', phoneCode: '+82' },
  { value: 'Costaricaine', label: 'Costaricaine', country: 'Costa Rica', phoneCode: '+506' },
  { value: 'Croate', label: 'Croate', country: 'Croatie', phoneCode: '+385' },
  { value: 'Cubaine', label: 'Cubaine', country: 'Cuba', phoneCode: '+53' },
  { value: 'Danoise', label: 'Danoise', country: 'Danemark', phoneCode: '+45' },
  { value: 'Djiboutienne', label: 'Djiboutienne', country: 'Djibouti', phoneCode: '+253' },
  { value: 'Dominicaine', label: 'Dominicaine', country: 'République dominicaine', phoneCode: '+1-809' },
  { value: 'Égyptienne', label: 'Égyptienne', country: 'Égypte', phoneCode: '+20' },
  { value: 'Émiratie', label: 'Émiratie', country: 'Émirats arabes unis', phoneCode: '+971' },
  { value: 'Équatorienne', label: 'Équatorienne', country: 'Équateur', phoneCode: '+593' },
  { value: 'Érythréenne', label: 'Érythréenne', country: 'Érythrée', phoneCode: '+291' },
  { value: 'Espagnole', label: 'Espagnole', country: 'Espagne', phoneCode: '+34' },
  { value: 'Estonienne', label: 'Estonienne', country: 'Estonie', phoneCode: '+372' },
  { value: 'Éthiopienne', label: 'Éthiopienne', country: 'Éthiopie', phoneCode: '+251' },
  { value: 'Fidjienne', label: 'Fidjienne', country: 'Fidji', phoneCode: '+679' },
  { value: 'Finlandaise', label: 'Finlandaise', country: 'Finlande', phoneCode: '+358' },
  { value: 'Française', label: 'Française', country: 'France', phoneCode: '+33' },
  { value: 'Gabonaise', label: 'Gabonaise', country: 'Gabon', phoneCode: '+241' },
  { value: 'Gambienne', label: 'Gambienne', country: 'Gambie', phoneCode: '+220' },
  { value: 'Géorgienne', label: 'Géorgienne', country: 'Géorgie', phoneCode: '+995' },
  { value: 'Ghanéenne', label: 'Ghanéenne', country: 'Ghana', phoneCode: '+233' },
  { value: 'Grecque', label: 'Grecque', country: 'Grèce', phoneCode: '+30' },
  { value: 'Guatémaltèque', label: 'Guatémaltèque', country: 'Guatemala', phoneCode: '+502' },
  { value: 'Guinéenne', label: 'Guinéenne', country: 'Guinée', phoneCode: '+224' },
  { value: 'Guyanaise', label: 'Guyanaise', country: 'Guyana', phoneCode: '+592' },
  { value: 'Haïtienne', label: 'Haïtienne', country: 'Haïti', phoneCode: '+509' },
  { value: 'Hondurienne', label: 'Hondurienne', country: 'Honduras', phoneCode: '+504' },
  { value: 'Hongroise', label: 'Hongroise', country: 'Hongrie', phoneCode: '+36' },
  { value: 'Indienne', label: 'Indienne', country: 'Inde', phoneCode: '+91' },
  { value: 'Indonésienne', label: 'Indonésienne', country: 'Indonésie', phoneCode: '+62' },
  { value: 'Irakienne', label: 'Irakienne', country: 'Irak', phoneCode: '+964' },
  { value: 'Iranienne', label: 'Iranienne', country: 'Iran', phoneCode: '+98' },
  { value: 'Irlandaise', label: 'Irlandaise', country: 'Irlande', phoneCode: '+353' },
  { value: 'Islandaise', label: 'Islandaise', country: 'Islande', phoneCode: '+354' },
  { value: 'Israélienne', label: 'Israélienne', country: 'Israël', phoneCode: '+972' },
  { value: 'Italienne', label: 'Italienne', country: 'Italie', phoneCode: '+39' },
  { value: 'Ivoirienne', label: 'Ivoirienne', country: 'Côte d\'Ivoire', phoneCode: '+225' },
  { value: 'Jamaïcaine', label: 'Jamaïcaine', country: 'Jamaïque', phoneCode: '+1-876' },
  { value: 'Japonaise', label: 'Japonaise', country: 'Japon', phoneCode: '+81' },
  { value: 'Jordanienne', label: 'Jordanienne', country: 'Jordanie', phoneCode: '+962' },
  { value: 'Kazakhe', label: 'Kazakhe', country: 'Kazakhstan', phoneCode: '+7' },
  { value: 'Kenyane', label: 'Kenyane', country: 'Kenya', phoneCode: '+254' },
  { value: 'Kirghize', label: 'Kirghize', country: 'Kirghizistan', phoneCode: '+996' },
  { value: 'Koweïtienne', label: 'Koweïtienne', country: 'Koweït', phoneCode: '+965' },
  { value: 'Laotienne', label: 'Laotienne', country: 'Laos', phoneCode: '+856' },
  { value: 'Lettonne', label: 'Lettonne', country: 'Lettonie', phoneCode: '+371' },
  { value: 'Libanaise', label: 'Libanaise', country: 'Liban', phoneCode: '+961' },
  { value: 'Libérienne', label: 'Libérienne', country: 'Libéria', phoneCode: '+231' },
  { value: 'Libyenne', label: 'Libyenne', country: 'Libye', phoneCode: '+218' },
  { value: 'Lituanienne', label: 'Lituanienne', country: 'Lituanie', phoneCode: '+370' },
  { value: 'Luxembourgeoise', label: 'Luxembourgeoise', country: 'Luxembourg', phoneCode: '+352' },
  { value: 'Macédonienne', label: 'Macédonienne', country: 'Macédoine du Nord', phoneCode: '+389' },
  { value: 'Madagascarienne', label: 'Madagascarienne', country: 'Madagascar', phoneCode: '+261' },
  { value: 'Malaisienne', label: 'Malaisienne', country: 'Malaisie', phoneCode: '+60' },
  { value: 'Malawienne', label: 'Malawienne', country: 'Malawi', phoneCode: '+265' },
  { value: 'Maldivienne', label: 'Maldivienne', country: 'Maldives', phoneCode: '+960' },
  { value: 'Malienne', label: 'Malienne', country: 'Mali', phoneCode: '+223' },
  { value: 'Maltaise', label: 'Maltaise', country: 'Malte', phoneCode: '+356' },
  { value: 'Marocaine', label: 'Marocaine', country: 'Maroc', phoneCode: '+212' },
  { value: 'Mauricienne', label: 'Mauricienne', country: 'Maurice', phoneCode: '+230' },
  { value: 'Mauritanienne', label: 'Mauritanienne', country: 'Mauritanie', phoneCode: '+222' },
  { value: 'Mexicaine', label: 'Mexicaine', country: 'Mexique', phoneCode: '+52' },
  { value: 'Moldave', label: 'Moldave', country: 'Moldavie', phoneCode: '+373' },
  { value: 'Monégasque', label: 'Monégasque', country: 'Monaco', phoneCode: '+377' },
  { value: 'Mongole', label: 'Mongole', country: 'Mongolie', phoneCode: '+976' },
  { value: 'Monténégrine', label: 'Monténégrine', country: 'Monténégro', phoneCode: '+382' },
  { value: 'Mozambicaine', label: 'Mozambicaine', country: 'Mozambique', phoneCode: '+258' },
  { value: 'Namibienne', label: 'Namibienne', country: 'Namibie', phoneCode: '+264' },
  { value: 'Népalaise', label: 'Népalaise', country: 'Népal', phoneCode: '+977' },
  { value: 'Nicaraguayenne', label: 'Nicaraguayenne', country: 'Nicaragua', phoneCode: '+505' },
  { value: 'Nigériane', label: 'Nigériane', country: 'Nigeria', phoneCode: '+234' },
  { value: 'Nigérienne', label: 'Nigérienne', country: 'Niger', phoneCode: '+227' },
  { value: 'Norvégienne', label: 'Norvégienne', country: 'Norvège', phoneCode: '+47' },
  { value: 'Néo-Zélandaise', label: 'Néo-Zélandaise', country: 'Nouvelle-Zélande', phoneCode: '+64' },
  { value: 'Omanaise', label: 'Omanaise', country: 'Oman', phoneCode: '+968' },
  { value: 'Ougandaise', label: 'Ougandaise', country: 'Ouganda', phoneCode: '+256' },
  { value: 'Ouzbèke', label: 'Ouzbèke', country: 'Ouzbékistan', phoneCode: '+998' },
  { value: 'Pakistanaise', label: 'Pakistanaise', country: 'Pakistan', phoneCode: '+92' },
  { value: 'Panaméenne', label: 'Panaméenne', country: 'Panama', phoneCode: '+507' },
  { value: 'Papouasienne', label: 'Papouasienne', country: 'Papouasie-Nouvelle-Guinée', phoneCode: '+675' },
  { value: 'Paraguayenne', label: 'Paraguayenne', country: 'Paraguay', phoneCode: '+595' },
  { value: 'Péruvienne', label: 'Péruvienne', country: 'Pérou', phoneCode: '+51' },
  { value: 'Philippine', label: 'Philippine', country: 'Philippines', phoneCode: '+63' },
  { value: 'Polonaise', label: 'Polonaise', country: 'Pologne', phoneCode: '+48' },
  { value: 'Portugaise', label: 'Portugaise', country: 'Portugal', phoneCode: '+351' },
  { value: 'Qatarienne', label: 'Qatarienne', country: 'Qatar', phoneCode: '+974' },
  { value: 'Roumaine', label: 'Roumaine', country: 'Roumanie', phoneCode: '+40' },
  { value: 'Russe', label: 'Russe', country: 'Russie', phoneCode: '+7' },
  { value: 'Rwandaise', label: 'Rwandaise', country: 'Rwanda', phoneCode: '+250' },
  { value: 'Salvadorienne', label: 'Salvadorienne', country: 'El Salvador', phoneCode: '+503' },
  { value: 'Sénégalaise', label: 'Sénégalaise', country: 'Sénégal', phoneCode: '+221' },
  { value: 'Serbe', label: 'Serbe', country: 'Serbie', phoneCode: '+381' },
  { value: 'Seychelloise', label: 'Seychelloise', country: 'Seychelles', phoneCode: '+248' },
  { value: 'Sierra-Léonaise', label: 'Sierra-Léonaise', country: 'Sierra Leone', phoneCode: '+232' },
  { value: 'Singapourienne', label: 'Singapourienne', country: 'Singapour', phoneCode: '+65' },
  { value: 'Slovaque', label: 'Slovaque', country: 'Slovaquie', phoneCode: '+421' },
  { value: 'Slovène', label: 'Slovène', country: 'Slovénie', phoneCode: '+386' },
  { value: 'Somalienne', label: 'Somalienne', country: 'Somalie', phoneCode: '+252' },
  { value: 'Soudanaise', label: 'Soudanaise', country: 'Soudan', phoneCode: '+249' },
  { value: 'Sri-Lankaise', label: 'Sri-Lankaise', country: 'Sri Lanka', phoneCode: '+94' },
  { value: 'Suédoise', label: 'Suédoise', country: 'Suède', phoneCode: '+46' },
  { value: 'Suisse', label: 'Suisse', country: 'Suisse', phoneCode: '+41' },
  { value: 'Surinamaise', label: 'Surinamaise', country: 'Suriname', phoneCode: '+597' },
  { value: 'Syrienne', label: 'Syrienne', country: 'Syrie', phoneCode: '+963' },
  { value: 'Tadjike', label: 'Tadjike', country: 'Tadjikistan', phoneCode: '+992' },
  { value: 'Tanzanienne', label: 'Tanzanienne', country: 'Tanzanie', phoneCode: '+255' },
  { value: 'Tchadienne', label: 'Tchadienne', country: 'Tchad', phoneCode: '+235' },
  { value: 'Tchèque', label: 'Tchèque', country: 'République tchèque', phoneCode: '+420' },
  { value: 'Thaïlandaise', label: 'Thaïlandaise', country: 'Thaïlande', phoneCode: '+66' },
  { value: 'Togolaise', label: 'Togolaise', country: 'Togo', phoneCode: '+228' },
  { value: 'Tunisienne', label: 'Tunisienne', country: 'Tunisie', phoneCode: '+216' },
  { value: 'Turkmène', label: 'Turkmène', country: 'Turkménistan', phoneCode: '+993' },
  { value: 'Turque', label: 'Turque', country: 'Turquie', phoneCode: '+90' },
  { value: 'Ukrainienne', label: 'Ukrainienne', country: 'Ukraine', phoneCode: '+380' },
  { value: 'Uruguayenne', label: 'Uruguayenne', country: 'Uruguay', phoneCode: '+598' },
  { value: 'Vénézuélienne', label: 'Vénézuélienne', country: 'Venezuela', phoneCode: '+58' },
  { value: 'Vietnamienne', label: 'Vietnamienne', country: 'Vietnam', phoneCode: '+84' },
  { value: 'Yéménite', label: 'Yéménite', country: 'Yémen', phoneCode: '+967' },
  { value: 'Zambienne', label: 'Zambienne', country: 'Zambie', phoneCode: '+260' },
  { value: 'Zimbabwéenne', label: 'Zimbabwéenne', country: 'Zimbabwe', phoneCode: '+263' },
  { value: 'Autre', label: 'Autre', country: 'Autre', phoneCode: '' }
];

// Fonction pour obtenir le code téléphone selon la nationalité
export const getPhoneCodeByNationality = (nationality) => {
  const nationalityData = NATIONALITIES.find(nat => nat.value === nationality);
  return nationalityData ? nationalityData.phoneCode : '';
};

// Fonction pour formater le téléphone selon le pays
export const formatPhoneByCountry = (phone, nationality) => {
  const phoneCode = getPhoneCodeByNationality(nationality);
  if (!phoneCode) return phone;
  
  // Nettoyer le numéro
  let cleanPhone = phone.replace(/[\s.-]/g, '');
  
  // Si le numéro commence déjà par le code pays, ne pas le modifier
  if (cleanPhone.startsWith(phoneCode.replace('+', ''))) {
    return phone;
  }
  
  // Si le numéro a déjà un code pays différent, ne pas le modifier
  if (cleanPhone.match(/^\+?\d{1,4}/)) {
    return phone;
  }
  
  // Ajouter le code pays seulement si nécessaire
  return `${phoneCode} ${cleanPhone}`;
};

// Formats de code postal par pays
export const POSTAL_CODE_FORMATS = {
  'France': { pattern: /^\d{5}$/, example: '75001', description: '5 chiffres' },
  'Belgique': { pattern: /^\d{4}$/, example: '1000', description: '4 chiffres' },
  'Suisse': { pattern: /^\d{4}$/, example: '8001', description: '4 chiffres' },
  'Canada': { pattern: /^[A-Za-z]\d[A-Za-z] \d[A-Za-z]\d$/, example: 'A1A 1A1', description: 'Format A1A 1A1' },
  'États-Unis': { pattern: /^\d{5}(-\d{4})?$/, example: '12345', description: '5 chiffres ou 5-4' },
  'Allemagne': { pattern: /^\d{5}$/, example: '10115', description: '5 chiffres' },
  'Espagne': { pattern: /^\d{5}$/, example: '28001', description: '5 chiffres' },
  'Italie': { pattern: /^\d{5}$/, example: '00100', description: '5 chiffres' },
  'Royaume-Uni': { pattern: /^[A-Z]{1,2}\d[A-Z\d]? \d[A-Z]{2}$/, example: 'SW1A 1AA', description: 'Format UK' },
  'Pays-Bas': { pattern: /^\d{4} [A-Z]{2}$/, example: '1234 AB', description: '4 chiffres + 2 lettres' },
  'Portugal': { pattern: /^\d{4}-\d{3}$/, example: '1000-001', description: '4-3 chiffres' },
  'Suède': { pattern: /^\d{3} \d{2}$/, example: '123 45', description: '3 2 chiffres' },
  'Norvège': { pattern: /^\d{4}$/, example: '0001', description: '4 chiffres' },
  'Danemark': { pattern: /^\d{4}$/, example: '1000', description: '4 chiffres' },
  'Finlande': { pattern: /^\d{5}$/, example: '00100', description: '5 chiffres' },
  'Pologne': { pattern: /^\d{2}-\d{3}$/, example: '00-001', description: '2-3 chiffres' },
  'République tchèque': { pattern: /^\d{3} \d{2}$/, example: '123 45', description: '3 2 chiffres' },
  'Hongrie': { pattern: /^\d{4}$/, example: '1000', description: '4 chiffres' },
  'Slovaquie': { pattern: /^\d{3} \d{2}$/, example: '123 45', description: '3 2 chiffres' },
  'Slovénie': { pattern: /^\d{4}$/, example: '1000', description: '4 chiffres' },
  'Croatie': { pattern: /^\d{5}$/, example: '10000', description: '5 chiffres' },
  'Serbie': { pattern: /^\d{5}$/, example: '11000', description: '5 chiffres' },
  'Bosnie-Herzégovine': { pattern: /^\d{5}$/, example: '71000', description: '5 chiffres' },
  'Monténégro': { pattern: /^\d{5}$/, example: '81000', description: '5 chiffres' },
  'Macédoine du Nord': { pattern: /^\d{4}$/, example: '1000', description: '4 chiffres' },
  'Albanie': { pattern: /^\d{4}$/, example: '1000', description: '4 chiffres' },
  'Grèce': { pattern: /^\d{3} \d{2}$/, example: '123 45', description: '3 2 chiffres' },
  'Bulgarie': { pattern: /^\d{4}$/, example: '1000', description: '4 chiffres' },
  'Roumanie': { pattern: /^\d{6}$/, example: '100000', description: '6 chiffres' },
  'Moldavie': { pattern: /^\d{4}$/, example: '2000', description: '4 chiffres' },
  'Ukraine': { pattern: /^\d{5}$/, example: '01001', description: '5 chiffres' },
  'Biélorussie': { pattern: /^\d{6}$/, example: '220000', description: '6 chiffres' },
  'Russie': { pattern: /^\d{6}$/, example: '100000', description: '6 chiffres' },
  'Kazakhstan': { pattern: /^\d{6}$/, example: '100000', description: '6 chiffres' },
  'Ouzbékistan': { pattern: /^\d{6}$/, example: '100000', description: '6 chiffres' },
  'Kirghizistan': { pattern: /^\d{6}$/, example: '100000', description: '6 chiffres' },
  'Tadjikistan': { pattern: /^\d{6}$/, example: '100000', description: '6 chiffres' },
  'Turkménistan': { pattern: /^\d{6}$/, example: '100000', description: '6 chiffres' },
  'Azerbaïdjan': { pattern: /^\d{4}$/, example: '1000', description: '4 chiffres' },
  'Géorgie': { pattern: /^\d{4}$/, example: '1000', description: '4 chiffres' },
  'Arménie': { pattern: /^\d{4}$/, example: '1000', description: '4 chiffres' },
  'Turquie': { pattern: /^\d{5}$/, example: '10000', description: '5 chiffres' },
  'Chypre': { pattern: /^\d{4}$/, example: '1000', description: '4 chiffres' },
  'Malte': { pattern: /^[A-Z]{3} \d{4}$/, example: 'ABC 1234', description: '3 lettres + 4 chiffres' },
  'Islande': { pattern: /^\d{3}$/, example: '100', description: '3 chiffres' },
  'Irlande': { pattern: /^[A-Z]\d{2} [A-Z0-9]{4}$/, example: 'A65 F4E2', description: 'Format irlandais' },
  'Luxembourg': { pattern: /^\d{4}$/, example: '1000', description: '4 chiffres' },
  'Monaco': { pattern: /^\d{5}$/, example: '98000', description: '5 chiffres' },
  'Andorre': { pattern: /^AD\d{3}$/, example: 'AD100', description: 'AD + 3 chiffres' },
  'Liechtenstein': { pattern: /^\d{4}$/, example: '1000', description: '4 chiffres' },
  'Saint-Marin': { pattern: /^4789\d$/, example: '47890', description: '4789 + 1 chiffre' },
  'Vatican': { pattern: /^00120$/, example: '00120', description: '00120' },
  'Autre': { pattern: /^.+$/, example: 'Format variable', description: 'Format variable' }
};

// Fonction pour obtenir le format de code postal selon la nationalité
export const getPostalCodeFormatByNationality = (nationality) => {
  const nationalityData = NATIONALITIES.find(nat => nat.value === nationality);
  if (!nationalityData) return POSTAL_CODE_FORMATS['France'];
  
  const country = nationalityData.country;
  return POSTAL_CODE_FORMATS[country] || POSTAL_CODE_FORMATS['Autre'];
};

// Fonction pour valider un code postal selon la nationalité
export const validatePostalCodeByNationality = (postalCode, nationality) => {
  const format = getPostalCodeFormatByNationality(nationality);
  return format.pattern.test(postalCode);
}; 