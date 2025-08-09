import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  Alert,
  Switch,
  FormControlLabel
} from '@mui/material';
import AdminPageShell from '../../components/ui/AdminPageShell';
import PageHeader from '../../components/ui/PageHeader';
import { reservationService } from '../../services/api.service';

const formatDateDisplay = (dateString) => {
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString('fr-FR');
  } catch {
    return dateString;
  }
};

const toInputDate = (d) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const isDateWithinReservation = (dayDate, startStr, endStr) => {
  const day = new Date(dayDate);
  day.setHours(0, 0, 0, 0);
  const start = new Date(startStr);
  start.setHours(0, 0, 0, 0);
  const end = new Date(endStr);
  end.setHours(23, 59, 59, 999);
  return start <= day && day <= end;
};

const ReservationsSummaryPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reservations, setReservations] = useState([]);
  const [selectedDate, setSelectedDate] = useState(() => toInputDate(new Date()));

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const resp = await reservationService.getAllReservations();
        if (resp.data?.success) {
          setReservations(resp.data.data || resp.data);
        }
      } catch (e) {
        console.error('Erreur chargement réservations:', e);
        setError('Erreur lors du chargement des réservations');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    if (!selectedDate) return [];
    return (reservations || []).filter((r) =>
      isDateWithinReservation(selectedDate, r.dateDebut, r.dateFin)
    );
  }, [reservations, selectedDate]);

  const deliveryStats = useMemo(() => {
    const delivered = filtered.filter((r) => (r?.clientInfo?.livraisonType || 'agence') !== 'agence').length;
    const notDelivered = filtered.length - delivered;
    return { delivered, notDelivered };
  }, [filtered]);

  return (
    <AdminPageShell maxWidth="lg">
      <PageHeader title="Récapitulatif des réservations (par jour)" />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
      )}

      <Paper sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <Typography variant="body1" fontWeight="medium">
              Filtrer par date
            </Typography>
            <TextField
              fullWidth
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              sx={{ mt: 1, maxWidth: 280 }}
              inputProps={{ 'aria-label': 'Sélectionner une date' }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Box textAlign={{ xs: 'left', md: 'right' }} display="flex" gap={1} justifyContent={{ xs: 'flex-start', md: 'flex-end' }} flexWrap>
              <Chip color="primary" label={`${filtered.length} réservation(s) ce jour`} />
              <Chip color="success" label={`Livrées: ${deliveryStats.delivered}`} variant="outlined" />
              <Chip color="warning" label={`Non livrées: ${deliveryStats.notDelivered}`} variant="outlined" />
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {loading ? (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Voiture</TableCell>
                <TableCell>Date début</TableCell>
                <TableCell>Date fin</TableCell>
                <TableCell>Livraison</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <Typography variant="body2" color="text.secondary">
                      Aucune réservation pour la date sélectionnée
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((r) => (
                  <TableRow key={r._id} hover>
                    <TableCell>
                      {r?.carId?.marque || ''} {r?.carId?.modele || ''}
                    </TableCell>
                    <TableCell>{formatDateDisplay(r.dateDebut)}</TableCell>
                    <TableCell>{formatDateDisplay(r.dateFin)}</TableCell>
                    <TableCell>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={!!r.isDelivered}
                            onChange={async (e) => {
                              try {
                                const next = e.target.checked;
                                await reservationService.updateDeliveryStatus(r._id, next);
                                setReservations((prev) => prev.map((it) => it._id === r._id ? { ...it, isDelivered: next, deliveredAt: next ? new Date().toISOString() : null } : it));
                              } catch (err) {
                                console.error('Erreur MAJ livraison:', err);
                              }
                            }}
                            color="success"
                          />
                        }
                        label={r.isDelivered ? 'Livrée' : 'Non livrée'}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </AdminPageShell>
  );
};

export default ReservationsSummaryPage;


