# Corrections supplémentaires
$filePath = "src\pages\admin\CarFormPage.jsx"
$content = Get-Content $filePath -Raw -Encoding UTF8

# Corriger fetchCar pour inclure getCategoryId ET séparer les images
$oldFetchCarSection = "setCar\(transformedCar\);\s+setSelectedImages\(carData\.images \|\| \[\]\);\s+console\.log\(' \[CAR-FORM\] Formulaire rempli avec succès'\);"
$newFetchCarSection = @"
setCar(transformedCar);
        //  CORRECTION: Séparer images existantes et nouvelles
        const existingImgs = carData.images || [];
        setExistingImages(existingImgs);
        setSelectedImages(existingImgs); // Pour affichage initial
        setNewImages([]); // Reset nouvelles images
        console.log(' [CAR-FORM] Images existantes chargées:', existingImgs.length);
        console.log(' [CAR-FORM] Formulaire rempli avec succès');
"@
$content = $content -replace $oldFetchCarSection, $newFetchCarSection

# Corriger la ligne category dans transformedCar pour utiliser getCategoryId
$oldCategoryLine = "category: carData\.categorieId \|\| carData\.category\?\._id \|\| '',"
$newCategoryLine = @"
//  CORRECTION PRINCIPALE: Utiliser la fonction helper pour la catégorie
        const categoryId = getCategoryId(carData.categorieId || carData.category);
        console.log(' [CAR-FORM] ID catégorie extrait:', categoryId);
        
        // Transformer les données du serveur vers le format du formulaire
        const transformedCar = {
          brand: carData.marque || '',
          model: carData.modele || '',
          year: carData.annee || new Date().getFullYear(),
          color: carData.couleur || '',
          mileage: carData.kilometrage || 0,
          price: carData.prix || 0,
          pricePerDay: carData.prixParJour || 0,
          transmission: carData.transmission || '',
          power: carData.puissance || 0,
          fuelType: carData.carburant || '',
          //  IMPORTANT: Utiliser l'ID string, pas l'objet
          category: categoryId,
"@

$content = $content -replace "// Transformer les données du serveur vers le format du formulaire[\s\S]*?category: carData\.categorieId \|\| carData\.category\?\._id \|\| '',", $newCategoryLine

Set-Content -Path $filePath -Value $content -Encoding UTF8

Write-Host " Corrections supplémentaires appliquées!" -ForegroundColor Green
