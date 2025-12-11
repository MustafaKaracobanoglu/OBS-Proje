import React, { useEffect, useState } from 'react';
import { 
  Container, Paper, Grid, Button, Box, CircularProgress, 
  Alert, Typography, useTheme
} from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import PersonRemoveIcon from '@mui/icons-material/PersonRemove';

import { useNavigate } from 'react-router-dom';
import { getProfessorsForFollow, toggleFollowProfessor } from '../services/api';
import { encodeId } from '../utils/hash'; 

function AkademikKadro() {
  const theme = useTheme();
  const navigate = useNavigate();
  const [professors, setProfessors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const themeColor = '#0d47a1'; 

  const loadData = async () => {
    try {
      const data = await getProfessorsForFollow();
      if (Array.isArray(data)) {
          setProfessors(data);
      } else {
          setError("Veri formatı hatalı.");
      }
    } catch (err) {
      console.error(err);
      setError("Veriler yüklenemedi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleToggle = async (profId) => {
    try {
      await toggleFollowProfessor(profId);
      setProfessors(prev => prev.map(p => {
        if (p.id === profId) {
          return { ...p, is_following: !p.is_following };
        }
        return p;
      }));
    } catch (err) { alert("İşlem başarısız."); }
  };

  const handleCardClick = (profId) => {
      const hashed = encodeId(profId);
      if (hashed) navigate(`/akademisyen/${hashed}`);
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;
  if (error) return <Alert severity="error" sx={{ mt: 5, mx: 'auto', maxWidth: 500 }}>{error}</Alert>;

  return (
    <Container maxWidth="lg" sx={{ mt: 5, pb: 8 }}>
      
      {/* --- BİLGİLENDİRME --- */}
      <Box sx={{ mb: 6, textAlign: 'center', px: 2 }}>
          <Typography variant="h4" fontWeight="800" color="primary" gutterBottom>
              Akademik Kadro
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 600, mx: 'auto', fontSize: '1.1rem' }}>
              İlgilendiğiniz akademisyenleri takip edebilir, detaylı profil bilgileri için karta tıklayabilirsiniz.
          </Typography>
      </Box>

      {/* --- LİSTE --- */}
      {professors.length === 0 ? (
          <Alert severity="info" sx={{ maxWidth: 500, mx: 'auto' }}>
            Sisteme kayıtlı akademisyen bulunmamaktadır.
          </Alert>
      ) : (
          <Grid container spacing={4} justifyContent="center"> 
            {professors.map((prof) => (
                <Grid item xs={12} sm={6} md={4} key={prof.id}>
                    <Paper 
                        elevation={2} 
                        onClick={() => handleCardClick(prof.id)}
                        sx={{ 
                            p: 3, 
                            height: '100%', 
                            display: 'flex', 
                            flexDirection: 'column',
                            alignItems: 'center',
                            borderRadius: 4, 
                            transition: 'all 0.3s ease',
                            position: 'relative',
                            overflow: 'hidden',
                            cursor: 'pointer',
                            bgcolor: '#fff',
                            '&:hover': { 
                                transform: 'translateY(-8px)', 
                                boxShadow: '0 12px 30px rgba(13, 71, 161, 0.15)' 
                            }
                        }}
                    >
                        {/* Üst Çizgi */}
                        <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 5, bgcolor: prof.is_following ? 'success.main' : themeColor }} />

                        {/* İÇERİK ALANI */}
                        <Box 
                            width="100%" 
                            flexGrow={1} 
                            display="flex" 
                            alignItems="center" 
                            justifyContent="center"
                            sx={{ minHeight: 110, px: 1 }} 
                        >
                            <Typography 
                                variant="h6" 
                                fontWeight="bold" 
                                color="#333"
                                align="center"
                                sx={{ lineHeight: 1.4, fontSize: '1.1rem' }}
                            >
                                {prof.title} {prof.first_name} {prof.last_name}
                            </Typography>
                        </Box>

                        {/* TAKİP BUTONU */}
                        <Button
                            variant={prof.is_following ? "outlined" : "contained"}
                            color={prof.is_following ? "success" : "primary"} 
                            startIcon={prof.is_following ? <PersonRemoveIcon /> : <PersonAddIcon />}
                            onClick={(e) => {
                                e.stopPropagation();
                                handleToggle(prof.id);
                            }}
                            fullWidth
                            sx={{ 
                                mt: 2, 
                                py: 1, 
                                borderRadius: 3, 
                                fontWeight: 'bold', 
                                textTransform: 'none', 
                                fontSize: '0.95rem',
                                bgcolor: prof.is_following ? 'transparent' : themeColor, 
                                borderColor: prof.is_following ? 'success.main' : 'transparent', 
                                color: prof.is_following ? 'success.main' : 'white', 
                                boxShadow: prof.is_following ? 'none' : '0 4px 12px rgba(13, 71, 161, 0.3)',
                                '&:hover': { 
                                    bgcolor: prof.is_following ? 'success.light' : '#002171', 
                                    color: 'white',
                                    borderColor: prof.is_following ? 'success.main' : 'transparent',
                                    boxShadow: '0 6px 15px rgba(13, 71, 161, 0.4)'
                                } 
                            }}
                        >
                            {prof.is_following ? "Takip Ediliyor" : "Takip Et"}
                        </Button>
                    </Paper>
                </Grid>
            ))}
          </Grid>
      )}
    </Container>
  );
}

export default AkademikKadro;