import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, Alert } from '@mui/material';
import { getImageUrl } from '../../utils/imageUtils';

const ImageTest = () => {
  const [testImages, setTestImages] = useState([]);
  const [loading, setLoading] = useState(false);

  const testImageUrls = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5001/test-images');
      const data = await response.json();
      setTestImages(data.files || []);
    } catch (error) {
      console.error('Erreur lors du test des images:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    testImageUrls();
  }, []);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        Test des Images
      </Typography>
      
      <Button onClick={testImageUrls} disabled={loading} sx={{ mb: 2 }}>
        {loading ? 'Chargement...' : 'Recharger les images'}
      </Button>

      {testImages.length > 0 ? (
        <Box>
          <Typography variant="h6" gutterBottom>
            Images trouvées ({testImages.length}) :
          </Typography>
          {testImages.map((image, index) => (
            <Box key={index} sx={{ mb: 3, p: 2, border: '1px solid #ddd', borderRadius: 1 }}>
              <Typography variant="body2" gutterBottom>
                <strong>Nom:</strong> {image.name}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>URL relative:</strong> {image.url}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>URL complète:</strong> {image.fullUrl}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>URL via getImageUrl:</strong> {getImageUrl(image.name)}
              </Typography>
              
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" gutterBottom>
                  Test d'affichage :
                </Typography>
                <img
                  src={getImageUrl(image.name)}
                  alt={`Test ${image.name}`}
                  style={{
                    width: '200px',
                    height: '150px',
                    objectFit: 'cover',
                    border: '1px solid #ccc'
                  }}
                  onLoad={() => console.log(`✅ Image chargée: ${image.name}`)}
                  onError={(e) => {
                    console.error(`❌ Erreur de chargement: ${image.name}`);
                    console.error('URL tentée:', e.target.src);
                  }}
                />
              </Box>
            </Box>
          ))}
        </Box>
      ) : (
        <Alert severity="info">
          Aucune image trouvée ou en cours de chargement...
        </Alert>
      )}
    </Box>
  );
};

export default ImageTest; 