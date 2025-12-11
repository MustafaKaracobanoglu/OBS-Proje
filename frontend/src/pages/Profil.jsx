import React, { useEffect, useState } from 'react';
import { 
  Container, Paper, Typography, TextField, Button, 
  Avatar, Box, Divider, Alert, CircularProgress, Grid, Chip, InputAdornment, Stack
} from '@mui/material';

// İkonlar
import LockResetIcon from '@mui/icons-material/LockReset';
import SaveIcon from '@mui/icons-material/Save';
import EmailIcon from '@mui/icons-material/Email';
import BusinessIcon from '@mui/icons-material/Business';
import BadgeIcon from '@mui/icons-material/Badge'; 
import SchoolIcon from '@mui/icons-material/School';
import PhoneIcon from '@mui/icons-material/Phone';
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom'; 
import InfoIcon from '@mui/icons-material/Info';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';

import { getMyProfile, changePassword } from '../services/api';

function Profil() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passData, setPassData] = useState({ old: '', new: '', confirm: '' });
  const [message, setMessage] = useState({ type: '', text: '' });

  const themeColor = '#0d47a1'; 

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await getMyProfile();
        setProfile(data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleChangePass = async () => {
    setMessage({ type: '', text: '' });
    if (!passData.old || !passData.new || !passData.confirm) {
      setMessage({ type: 'error', text: 'Lütfen tüm alanları doldurunuz.' });
      return;
    }
    if (passData.new !== passData.confirm) {
      setMessage({ type: 'error', text: 'Yeni şifreler uyuşmuyor.' });
      return;
    }
    try {
      await changePassword(passData.old, passData.new);
      setMessage({ type: 'success', text: 'Şifre güncellendi!' });
      setPassData({ old: '', new: '', confirm: '' });
      setTimeout(() => {
        setShowPasswordForm(false); 
        setMessage({ type: '', text: '' });
      }, 2000);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Hata oluştu.' });
    }
  };

  const getInitials = (name) => {
    if (!name) return "U";
    const parts = name.split(' ');
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;

  const isProfessor = profile.role === 'Professor';

  
  const readOnlyBoxStyle = {
      '& .MuiOutlinedInput-root': {
          bgcolor: 'transparent',
          borderRadius: 2,
          transition: 'all 0.2s ease-in-out',
          
          '& fieldset': {
              borderColor: 'rgba(0, 0, 0, 0.08)', 
          },
          
          '&:hover fieldset': {
              borderColor: `${themeColor}60`, 
          },
          
          '&.Mui-focused fieldset': {
              borderColor: themeColor, 
              borderWidth: '2px', 
          },
          '&.Mui-focused': {
              bgcolor: `${themeColor}05`, 
          }
      },
      '& input': {
          textAlign: 'center', 
          fontWeight: 600,
          color: '#333',
          cursor: 'default', 
          caretColor: 'transparent' 
      },
      '& .MuiInputAdornment-root': {
          color: themeColor, 
          opacity: 0.8,
          cursor: 'default' 
      },
      '& .MuiInputLabel-root.Mui-focused': {
          color: themeColor,
          fontWeight: 'normal', 
      }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 8 }}>
      
      {/* --- 1. KUTU: KİMLİK VE KURUMSAL BİLGİLER --- */}
      <Paper elevation={4} sx={{ borderRadius: 4, overflow: 'hidden', mb: 4, bgcolor: '#ffffff' }}>
        
        {/* Mavi Kapak */}
        <Box sx={{ height: 110, background: `linear-gradient(135deg, ${themeColor} 0%, #1565c0 100%)` }} />

        <Box sx={{ px: 4, pb: 6 }}>
            
            {/* Avatar ve İsim */}
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: -7, mb: 5 }}>
                <Avatar 
                    sx={{ 
                        width: 130, height: 130, 
                        bgcolor: 'white', color: themeColor, 
                        fontSize: '3.2rem', 
                        boxShadow: '0 6px 16px rgba(0,0,0,0.15)',
                        border: '6px solid white' 
                    }}
                >
                    {getInitials(profile.details.full_name)}
                </Avatar>

                <Typography variant="h4" fontWeight="800" color="#222" sx={{ mt: 2, textAlign: 'center' }}>
                    {profile.details.full_name}
                </Typography>

                <Chip 
                    icon={<VerifiedUserIcon sx={{ fontSize: '16px !important' }} />}
                    label={profile.role === 'Student' ? 'Öğrenci' : isProfessor ? 'Akademisyen' : 'Yönetici'} 
                    size="small"
                    sx={{ mt: 1.5, bgcolor: `${themeColor}10`, color: themeColor, fontWeight: 'bold', border: `1px solid ${themeColor}20` }}
                />
            </Box>

            <Divider sx={{ mb: 5, opacity: 0.6 }}>
                <Chip label="KURUMSAL BİLGİLER" size="small" sx={{ fontWeight: 'bold', color: 'text.secondary', bgcolor: '#f5f5f5' }} />
            </Divider>

            {/* Bilgi Inputları */}
            <Grid container spacing={3} justifyContent="center">
                
                {/* E-Posta */}
                <Grid item xs={12} md={6}>
                    <TextField 
                        label="E-Posta Adresi" fullWidth variant="outlined" 
                        value={profile.email} 
                        InputProps={{ readOnly: true, startAdornment: (<InputAdornment position="start"><EmailIcon fontSize="small"/></InputAdornment>) }} 
                        sx={readOnlyBoxStyle}
                    />
                </Grid>

                {/* Bölüm */}
                <Grid item xs={12} md={6}>
                    <TextField 
                        label="Bölüm / Birim" fullWidth variant="outlined" 
                        value={profile.details.department || "Belirtilmemiş"} 
                        InputProps={{ readOnly: true, startAdornment: (<InputAdornment position="start"><BusinessIcon fontSize="small"/></InputAdornment>) }} 
                        sx={readOnlyBoxStyle}
                    />
                </Grid>

                {/* Rol Bazlı Alanlar */}
                {profile.role === 'Student' && (
                    <Grid item xs={12}>
                        <TextField 
                            label="Öğrenci Numarası" fullWidth variant="outlined" 
                            value={profile.details.school_no} 
                            InputProps={{ readOnly: true, startAdornment: (<InputAdornment position="start"><SchoolIcon fontSize="small"/></InputAdornment>) }} 
                            sx={readOnlyBoxStyle}
                        />
                    </Grid>
                )}

                {isProfessor && (
                    <>
                        <Grid item xs={12} md={6}>
                            <TextField 
                                label="Dahili Telefon" fullWidth variant="outlined" 
                                value={profile.details.phone || "-"} 
                                InputProps={{ readOnly: true, startAdornment: (<InputAdornment position="start"><PhoneIcon fontSize="small"/></InputAdornment>) }} 
                                sx={readOnlyBoxStyle}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField 
                                label="Oda No" fullWidth variant="outlined" 
                                value={profile.details.office || "-"} 
                                InputProps={{ readOnly: true, startAdornment: (<InputAdornment position="start"><MeetingRoomIcon fontSize="small"/></InputAdornment>) }} 
                                sx={readOnlyBoxStyle}
                            />
                        </Grid>
                    </>
                )}
            </Grid>
        </Box>
      </Paper>


      {/* --- 2. KUTU: SİSTEM VE GÜVENLİK --- */}
      <Paper elevation={3} sx={{ borderRadius: 4, p: 4, bgcolor: '#ffffff' }}>
          
          <Alert 
              severity="info" 
              icon={<InfoIcon fontSize="inherit" />}
              sx={{ 
                  mb: 4, borderRadius: 3,
                  bgcolor: '#f5f9ff', color: '#0d47a1',
                  border: '1px solid #e3f2fd',
                  '& .MuiAlert-icon': { color: '#0d47a1' } 
              }}
          >
              <Typography variant="subtitle2" fontWeight="bold">Hesap Bilgilendirmesi</Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Kişisel bilgilerinizde bir hata olduğunu düşünüyorsanız, lütfen Öğrenci İşleri ile iletişime geçiniz.
              </Typography>
          </Alert>

          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6" fontWeight="800" color="#333" sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box sx={{ bgcolor: '#ffebee', p: 1, borderRadius: 2, color: '#d32f2f', display: 'flex' }}><LockResetIcon /></Box>
                  Güvenlik Ayarları
              </Typography>
              
              {!showPasswordForm && (
                  <Button 
                      variant="outlined" 
                      onClick={() => setShowPasswordForm(true)}
                      sx={{ 
                          borderColor: '#d32f2f', color: '#d32f2f', 
                          textTransform: 'none', borderRadius: 50, px: 3, fontWeight: 'bold',
                          '&:hover': { bgcolor: '#ffebee', borderColor: '#d32f2f' } 
                      }}
                  >
                      Şifre Değiştir
                  </Button>
              )}
          </Box>
          
          <Divider sx={{ mb: showPasswordForm ? 4 : 0, opacity: 0.5 }} />

          {showPasswordForm && (
              <Box sx={{ bgcolor: '#fafafa', p: 4, borderRadius: 3, border: '1px solid #f0f0f0' }}>
                  {message.text && <Alert severity={message.type} sx={{ mb: 3 }}>{message.text}</Alert>}
                  
                  <Grid container spacing={3}>
                      <Grid item xs={12}>
                          <TextField 
                              label="Mevcut Şifre" type="password" fullWidth size="small" variant="outlined" 
                              sx={{ bgcolor: 'white' }}
                              value={passData.old} onChange={(e) => setPassData({...passData, old: e.target.value})}
                          />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                          <TextField 
                              label="Yeni Şifre" type="password" fullWidth size="small" variant="outlined" 
                              sx={{ bgcolor: 'white' }}
                              value={passData.new} onChange={(e) => setPassData({...passData, new: e.target.value})}
                          />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                          <TextField 
                              label="Yeni Şifre (Tekrar)" type="password" fullWidth size="small" variant="outlined" 
                              sx={{ bgcolor: 'white' }}
                              value={passData.confirm} onChange={(e) => setPassData({...passData, confirm: e.target.value})}
                          />
                      </Grid>
                  </Grid>

                  <Box display="flex" gap={2} mt={4} justifyContent="flex-end">
                      <Button variant="text" color="inherit" onClick={() => setShowPasswordForm(false)} sx={{ textTransform: 'none', fontWeight: 'bold' }}>
                          Vazgeç
                      </Button>
                      <Button 
                          variant="contained" 
                          disableElevation
                          sx={{ bgcolor: themeColor, px: 4, py: 1, textTransform: 'none', borderRadius: 2, fontWeight: 'bold' }} 
                          startIcon={<SaveIcon />} 
                          onClick={handleChangePass}
                      >
                          Güncelle
                      </Button>
                  </Box>
              </Box>
          )}
      </Paper>

    </Container>
  );
}

export default Profil;