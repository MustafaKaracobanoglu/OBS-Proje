import React, { useEffect, useState } from 'react';
import { 
  Container, Grid, Paper, Typography, Box, CircularProgress, 
  Alert, IconButton, Button, Dialog, DialogTitle, DialogContent, 
  TextField, DialogActions, FormControl, InputLabel, Select, MenuItem, Stack, Tooltip
} from '@mui/material';

import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit'; 
import AddIcon from '@mui/icons-material/Add';
import InfoIcon from '@mui/icons-material/Info'; 
import WarningAmberIcon from '@mui/icons-material/WarningAmber'; 
import CheckCircleIcon from '@mui/icons-material/CheckCircle'; 
import ErrorIcon from '@mui/icons-material/Error'; 

import { getMyProfile, getUserRole } from '../services/api';
import axios from 'axios';

function Home() {
  const [profile, setProfile] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Admin İşlemleri
  const [openModal, setOpenModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false); 
  const [selectedAlertId, setSelectedAlertId] = useState(null); 
  const [formData, setFormData] = useState({ title: '', content: '', severity: 'info' });

  const roleId = getUserRole();
  const isAdmin = roleId === 1; 

  // --- BOLD TEXT PARSER ---
  const formatText = (text) => {
      if (!text) return "";
      const parts = text.split(/(\*\*.*?\*\*)/g); 
      return parts.map((part, index) => {
          if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={index} style={{ fontWeight: 900 }}>{part.slice(2, -2)}</strong>;
          }
          return part;
      });
  };

  const fetchAlerts = async () => {
      const token = localStorage.getItem('token');
      try {
          const res = await axios.get('http://127.0.0.1:5000/api/alerts', {
              headers: { Authorization: `Bearer ${token}` }
          });
          setAlerts(res.data);
      } catch (err) { console.error("Duyuru hatası", err); }
  };

  const handleOpenModal = (alert = null) => {
      if (alert) {
          setIsEditMode(true);
          setSelectedAlertId(alert.id);
          setFormData({ title: alert.title, content: alert.content, severity: alert.severity });
      } else {
          setIsEditMode(false);
          setSelectedAlertId(null);
          setFormData({ title: '', content: '', severity: 'info' });
      }
      setOpenModal(true);
  };

  const handleSaveAlert = async () => {
      const token = localStorage.getItem('token');
      try {
          if (isEditMode) {
              await axios.put(`http://127.0.0.1:5000/api/alerts/${selectedAlertId}`, formData, {
                  headers: { Authorization: `Bearer ${token}` }
              });
          } else {
              await axios.post('http://127.0.0.1:5000/api/alerts', formData, {
                  headers: { Authorization: `Bearer ${token}` }
              });
          }
          setOpenModal(false);
          fetchAlerts(); 
      } catch (err) { alert("İşlem başarısız."); }
  };

  const handleDeleteAlert = async (id) => {
      if(!window.confirm("Silmek istediğinize emin misiniz?")) return;
      const token = localStorage.getItem('token');
      try {
          await axios.delete(`http://127.0.0.1:5000/api/alerts/${id}`, {
              headers: { Authorization: `Bearer ${token}` }
          });
          fetchAlerts();
      } catch (err) { alert("Silinemedi."); }
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const profData = await getMyProfile();
        setProfile(profData);
        await fetchAlerts();
      } catch (err) { 
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;

  const fullName = profile?.details?.full_name || "Kullanıcı";

  const getIcon = (severity) => {
      switch(severity) {
          case 'warning': return <WarningAmberIcon fontSize="inherit" />;
          case 'error': return <ErrorIcon fontSize="inherit" />;
          case 'success': return <CheckCircleIcon fontSize="inherit" />;
          default: return <InfoIcon fontSize="inherit" />;
      }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 8 }}>
      
      {/* BAŞLIK ALANI */}
      <Box mb={4} display="flex" justifyContent="space-between" alignItems="center">
        <Box>
            <Typography variant="h4" fontWeight="800" color="#333">
                Merhaba, {fullName} 👋
            </Typography>
            <Typography variant="body1" color="text.secondary">
                Sistem Duyuruları ve Bilgilendirme
            </Typography>
        </Box>
        
        {isAdmin && (
            <Button 
                variant="contained" 
                startIcon={<AddIcon />} 
                onClick={() => handleOpenModal()}
                color="secondary"
                sx={{ fontWeight: 'bold' }}
            >
                Yeni Duyuru
            </Button>
        )}
      </Box>

      {/* DUYURU GRID ALANI */}
      <Grid container spacing={3}>
          {alerts.length === 0 ? (
              <Grid size={{ xs: 12 }}>
                  <Alert severity="info" variant="outlined">Şu an aktif bir sistem duyurusu bulunmamaktadır.</Alert>
              </Grid>
          ) : (
              alerts.map((alert) => (
                  <Grid size={{ xs: 12, md: 6 }} key={alert.id}>
                      <Paper 
                        elevation={2} 
                        sx={{ 
                            p: 3, 
                            height: '100%', 
                            display: 'flex', 
                            flexDirection: 'column', 
                            position: 'relative',
                            bgcolor: alert.severity === 'info' ? '#e3f2fd' : 
                                     alert.severity === 'warning' ? '#fff8e1' : 
                                     alert.severity === 'error' ? '#ffebee' : '#e8f5e9',
                            border: `1px solid ${
                                alert.severity === 'info' ? '#90caf9' : 
                                alert.severity === 'warning' ? '#ffe0b2' : 
                                alert.severity === 'error' ? '#ef9a9a' : '#a5d6a7'
                            }`,
                            borderRadius: 3,
                            transition: 'transform 0.2s',
                            '&:hover': { transform: 'translateY(-2px)', boxShadow: 3 }
                        }}
                      >
                          {/* Admin İşlem Butonları */}
                          {isAdmin && (
                              <Box sx={{ position: 'absolute', top: 10, right: 10, display: 'flex', gap: 0.5 }}>
                                  <Tooltip title="Düzenle">
                                    <IconButton size="small" onClick={() => handleOpenModal(alert)} sx={{ bgcolor: 'white', '&:hover': { bgcolor: '#f5f5f5' } }}>
                                        <EditIcon fontSize="small" color="primary" />
                                    </IconButton>
                                  </Tooltip>
                                  <Tooltip title="Sil">
                                    <IconButton size="small" onClick={() => handleDeleteAlert(alert.id)} sx={{ bgcolor: 'white', '&:hover': { bgcolor: '#ffebee' } }}>
                                        <DeleteIcon fontSize="small" color="error" />
                                    </IconButton>
                                  </Tooltip>
                              </Box>
                          )}

                          <Box display="flex" alignItems="center" gap={1.5} mb={2} pr={isAdmin ? 8 : 0}>
                              <Box sx={{ 
                                  color: alert.severity === 'info' ? '#1565c0' : 
                                         alert.severity === 'warning' ? '#e65100' : 
                                         alert.severity === 'error' ? '#c62828' : '#2e7d32',
                                  display: 'flex'
                              }}>
                                  {getIcon(alert.severity)}
                              </Box>
                              <Typography variant="h6" fontWeight="bold" sx={{ color: '#222', lineHeight: 1.3 }}>
                                  {alert.title}
                              </Typography>
                          </Box>
                          
                          <Typography 
                            variant="body1" 
                            sx={{ 
                                flexGrow: 1, 
                                whiteSpace: 'pre-line', 
                                color: '#333',
                                fontSize: '0.95rem',
                                lineHeight: 1.6
                            }}
                          >
                              {formatText(alert.content)}
                          </Typography>
                          
                          <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block', textAlign: 'right', fontWeight: 'bold' }}>
                              {alert.date}
                          </Typography>
                      </Paper>
                  </Grid>
              ))
          )}
      </Grid>

      {/* --- DUYURU MODALI --- */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} fullWidth maxWidth="sm">
          <DialogTitle>{isEditMode ? "Duyuruyu Düzenle" : "Yeni Sistem Duyurusu"}</DialogTitle>
          <DialogContent>
              <Alert severity="info" sx={{ mb: 2, mt: 1 }}>
                  Metin içinde kalın yazmak istediğiniz yerleri <strong>**kelime**</strong> şeklinde yıldızlar arasına alabilirsiniz.
              </Alert>
              <Stack spacing={2}>
                  <TextField 
                      label="Başlık" fullWidth 
                      value={formData.title} 
                      onChange={(e) => setFormData({...formData, title: e.target.value})} 
                  />
                  <FormControl fullWidth>
                      <InputLabel>Duyuru Tipi (Renk)</InputLabel>
                      <Select 
                          value={formData.severity} 
                          label="Duyuru Tipi (Renk)"
                          onChange={(e) => setFormData({...formData, severity: e.target.value})}
                      >
                          <MenuItem value="info">Mavi (Bilgi)</MenuItem>
                          <MenuItem value="warning">Turuncu (Uyarı/Dikkat)</MenuItem>
                          <MenuItem value="error">Kırmızı (Kritik/Yasak)</MenuItem>
                          <MenuItem value="success">Yeşil (Başarılı/Duyuru)</MenuItem>
                      </Select>
                  </FormControl>
                  <TextField 
                      label="İçerik" fullWidth multiline rows={6} 
                      value={formData.content} 
                      onChange={(e) => setFormData({...formData, content: e.target.value})} 
                      placeholder="Örn: Sınavlara **kimliksiz** girmek yasaktır."
                  />
              </Stack>
          </DialogContent>
          <DialogActions>
              <Button onClick={() => setOpenModal(false)} color="inherit">İptal</Button>
              <Button onClick={handleSaveAlert} variant="contained" color="primary">
                  {isEditMode ? "Güncelle" : "Yayınla"}
              </Button>
          </DialogActions>
      </Dialog>

    </Container>
  );
}

export default Home;