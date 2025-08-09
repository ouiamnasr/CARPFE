import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Button,
  TextField,
  Alert,
  Divider,
  Avatar,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { Person, DriveEta, Upload, Check, Warning } from '@mui/icons-material';
import { updateProfile } from '../features/auth/authSlice';
import { documentService } from '../services/api.service';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((state) => state.auth);
  
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    address: '',
    driverLicense: '',
  });
  const [documents, setDocuments] = useState({
    licenseFile: null,
    identityFile: null,
    proofOfAddress: null,
  });
  const [uploadDialog, setUploadDialog] = useState(false);
  const [uploadType, setUploadType] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phoneNumber: user.phoneNumber || '',
        address: user.address || '',
        driverLicense: user.driverLicense || '',
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setDocuments(prev => ({
        ...prev,
        [`${uploadType}File`]: file
      }));
    }
  };

  const handleSubmitProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await dispatch(updateProfile(formData)).unwrap();
      setSuccess('Profil mis à jour avec succès');
      setEditing(false);
    } catch (error) {
      setError(error.message || 'Erreur lors de la mise à jour du profil');
    }
  };

  const handleUploadDocument = async () => {
    if (!documents[`${uploadType}File`]) {
      setError('Veuillez sélectionner un fichier');
      return;
    }

    const formData = new FormData();
    formData.append('document', documents[`${uploadType}File`]);
    formData.append('type', uploadType);

    try {
      await documentService.uploadDocument(documents[`${uploadType}File`], uploadType);
      setSuccess(`Document ${getDocumentLabel(uploadType)} uploadé avec succès`);
      setUploadDialog(false);
      setDocuments(prev => ({
        ...prev,
        [`${uploadType}File`]: null
      }));
    } catch (error) {
      setError('Erreur lors de l\'upload du document');
    }
  };

  const getDocumentLabel = (type) => {
    switch (type) {
      case 'license':
        return 'Permis de conduire';
      case 'identity':
        return 'Pièce d\'identité';
      case 'proofOfAddress':
        return 'Justificatif de domicile';
      default:
        return 'Document';
    }
  };

  const getDocumentStatus = (type) => {
    const hasDoc = Array.isArray(user?.documents) && user.documents.some((doc) => doc?.type === type);
    if (!hasDoc) return 'missing';
    const found = user.documents.find((doc) => doc?.type === type);
    return found?.verified ? 'verified' : 'pending';
  };

  const getVerificationChip = (status) => {
    switch (status) {
      case 'verified':
        return <Chip icon={<Check />} label="Vérifié" color="success" size="small" />;
      case 'pending':
        return <Chip icon={<Warning />} label="En attente" color="warning" size="small" />;
      case 'missing':
        return <Chip label="Manquant" color="error" size="small" />;
      default:
        return <Chip label="Inconnu" color="default" size="small" />;
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        Mon Profil
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {success}
        </Alert>
      )}

      <Grid container spacing={4}>
        {/* Informations personnelles */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6">
                  Informations personnelles
                </Typography>
                <Button
                  variant={editing ? "outlined" : "contained"}
                  onClick={() => setEditing(!editing)}
                >
                  {editing ? 'Annuler' : 'Modifier'}
                </Button>
              </Box>

              <Box component="form" onSubmit={handleSubmitProfile}>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      name="firstName"
                      label="Prénom"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      disabled={!editing}
                      fullWidth
                      required
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      name="lastName"
                      label="Nom"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      disabled={!editing}
                      fullWidth
                      required
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      name="email"
                      label="Email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      disabled={!editing}
                      fullWidth
                      required
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      name="phoneNumber"
                      label="Téléphone"
                      value={formData.phoneNumber}
                      onChange={handleInputChange}
                      disabled={!editing}
                      fullWidth
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      name="driverLicense"
                      label="N° Permis de conduire"
                      value={formData.driverLicense}
                      onChange={handleInputChange}
                      disabled={!editing}
                      fullWidth
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      name="address"
                      label="Adresse"
                      value={formData.address}
                      onChange={handleInputChange}
                      disabled={!editing}
                      fullWidth
                      multiline
                      rows={2}
                    />
                  </Grid>

                  {editing && (
                    <Grid item xs={12}>
                      <Button
                        type="submit"
                        variant="contained"
                        size="large"
                        disabled={loading}
                      >
                        {loading ? <CircularProgress size={24} /> : 'Sauvegarder'}
                      </Button>
                    </Grid>
                  )}
                </Grid>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Sidebar avec avatar et résumé */}
        <Grid item xs={12} md={4}>
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Avatar
                sx={{ width: 80, height: 80, mx: 'auto', mb: 2, bgcolor: 'primary.main' }}
              >
                <Person sx={{ fontSize: 40 }} />
              </Avatar>
              
              <Typography variant="h6" gutterBottom>
                {user?.firstName} {user?.lastName}
              </Typography>
              
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {user?.email}
              </Typography>
              
              <Chip 
                label={user?.role === 'admin' ? 'Administrateur' : 'Client'}
                color="primary"
                size="small"
              />
            </CardContent>
          </Card>

          {/* Documents */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Documents
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2">
                    Permis de conduire
                  </Typography>
                  {getVerificationChip(getDocumentStatus('license'))}
                </Box>
                
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<Upload />}
                  onClick={() => {
                    setUploadType('license');
                    setUploadDialog(true);
                  }}
                  fullWidth
                >
                  Uploader
                </Button>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2">
                    Pièce d'identité
                  </Typography>
                  {getVerificationChip(getDocumentStatus('identity'))}
                </Box>
                
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<Upload />}
                  onClick={() => {
                    setUploadType('identity');
                    setUploadDialog(true);
                  }}
                  fullWidth
                >
                  Uploader
                </Button>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2">
                    Justificatif de domicile
                  </Typography>
                  {getVerificationChip(getDocumentStatus('proofOfAddress'))}
                </Box>
                
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<Upload />}
                  onClick={() => {
                    setUploadType('proofOfAddress');
                    setUploadDialog(true);
                  }}
                  fullWidth
                >
                  Uploader
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Dialog d'upload de document */}
      <Dialog
        open={uploadDialog}
        onClose={() => setUploadDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Uploader {getDocumentLabel(uploadType)}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={handleFileChange}
              style={{ marginBottom: '16px' }}
            />
            
            <Typography variant="body2" color="text.secondary">
              Formats acceptés : JPG, PNG, PDF (Max 5MB)
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadDialog(false)}>
            Annuler
          </Button>
          <Button 
            onClick={handleUploadDocument}
            variant="contained"
            disabled={!documents[`${uploadType}File`]}
          >
            Uploader
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ProfilePage; 