# Script de correction pour CarFormPage.jsx
Write-Host " Application des corrections pour les images..." -ForegroundColor Yellow

$filePath = "src\pages\admin\CarFormPage.jsx"
$content = Get-Content $filePath -Raw -Encoding UTF8

# 1. Ajouter les nouveaux états
$content = $content -replace "const \[selectedImages, setSelectedImages\] = useState\(\[\]\);", "const [selectedImages, setSelectedImages] = useState([]);
  //  AJOUT: Séparer les images existantes des nouvelles
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);"

# 2. Corriger fetchCar - partie 1
$oldFetchCar = "setCar\(transformedCar\);\s+setSelectedImages\(carData\.images \|\| \[\]\);\s+console\.log\(' \[CAR-FORM\] Formulaire rempli avec succès'\);"
$newFetchCar = @"
setCar(transformedCar);
        //  CORRECTION: Séparer images existantes et nouvelles
        const existingImgs = carData.images || [];
        setExistingImages(existingImgs);
        setSelectedImages(existingImgs); // Pour affichage initial
        setNewImages([]); // Reset nouvelles images
        console.log(' [CAR-FORM] Images existantes chargées:', existingImgs.length);
        console.log(' [CAR-FORM] Formulaire rempli avec succès');
"@
$content = $content -replace $oldFetchCar, $newFetchCar

# 3. Corriger handleImageChange
$oldHandleImageChange = "const handleImageChange = \(event, setFieldValue\) => \{\s+const files = Array\.from\(event\.target\.files\);\s+setSelectedImages\(prevImages => \[\.\.\.prevImages, \.\.\.files\]\);\s+setFieldValue\('images', files\);\s+\};"
$newHandleImageChange = @"
const handleImageChange = (event, setFieldValue) => {
    const files = Array.from(event.target.files);
    console.log(' [CAR-FORM] Nouvelles images sélectionnées:', files.length);
    
    //  CORRECTION: Stocker les nouvelles images séparément
    setNewImages(files);
    
    // Combiner pour l'affichage
    setSelectedImages([...existingImages, ...files]);
    
    // Formik reçoit les nouvelles images
    setFieldValue('images', files);
    
    console.log(' [CAR-FORM] Images existantes:', existingImages.length);
    console.log(' [CAR-FORM] Nouvelles images:', files.length);
  };
"@
$content = $content -replace $oldHandleImageChange, $newHandleImageChange

# 4. Corriger handleSubmit
$content = $content -replace "images: selectedImages", "//  CORRECTION: Ne pas envoyer images en mode édition
        // Le serveur ajoutera automatiquement req.files aux images existantes
        images: isEditMode ? undefined : selectedImages"

Set-Content -Path $filePath -Value $content -Encoding UTF8

Write-Host " Corrections appliquées!" -ForegroundColor Green
