import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Container, Paper, Typography, Box, Avatar, Button, 
  CircularProgress, Alert, Chip, Divider, Stack 
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom';
import SchoolIcon from '@mui/icons-material/School';

import { decodeId } from '../utils/hash';
import { getProfessorDetail } from '../services/api';

function AkademisyenDetay() {
  const { hashedId } = useParams(); 
  const navigate = useNavigate();
  const [prof, setProf] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProf = async () => {
      const realId = decodeId(hashedId);
      if (!realId) {
        setError("Geçersiz Profil Linki");
        setLoading(false);
        return;
      }
      try {
        const data = await getProfessorDetail(realId);
        setProf(data);
      } catch (err) {
        console.error("API Hatası:", err);
        setError("Akademisyen bulunamadı.");
      } finally {
        setLoading(false);
      }
    };
    if (hashedId) fetchProf();
  }, [hashedId]);

  if (loading) return <Box sx={{ display:'flex', justifyContent:'center', alignItems:'center', height:'80vh' }}><CircularProgress /></Box>;
  
  if (error) return (
    <Container maxWidth="sm" sx={{ mt: 10 }}>
        <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
        <Button variant="outlined" onClick={() => navigate('/akademik-kadro')}>Listeye Dön</Button>
    </Container>
  );

  if (!prof) return null;

  const themeColor = '#0d47a1'; 

  // --- KOMPAKT BİLGİ SATIRI ---
  const InfoRow = ({ icon, label, value }) => (
    <Box 
        sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            p: 1.5, 
            bgcolor: 'white', 
            borderRadius: 2,
            boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
            transition: 'transform 0.2s',
            '&:hover': { transform: 'translateX(3px)' }
        }}
    >
        <Box sx={{ mr: 2, color: themeColor, display: 'flex', opacity: 0.9 }}>
            {React.cloneElement(icon, { fontSize: "small" })} 
        </Box>
        <Box>
            <Typography variant="caption" display="block" color="text.secondary" fontWeight="bold" sx={{ fontSize: '0.7rem' }}>
                {label}
            </Typography>
            <Typography variant="body2" fontWeight="600" color="#333" sx={{ wordBreak: 'break-all', fontSize: '0.95rem' }}>
                {value || '-'}
            </Typography>
        </Box>
    </Box>
  );

  return (

    <Box 
        sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            minHeight: '80vh', 
            p: 1,
            bgcolor: '#f4f6f8'
        }}
    >
      <Paper 
        elevation={8} 
        sx={{ 
            width: '100%',
            maxWidth: 420, 
            borderRadius: 3, 
            overflow: 'hidden', 
            position: 'relative',
            bgcolor: '#ffffff'
        }}
      >
        
        {/* --- 1. BANNER  --- */}
        <Box sx={{ height: 110, background: `linear-gradient(135deg, ${themeColor} 0%, #1565c0 100%)` }}>
            <Button
                startIcon={<ArrowBackIcon />}
                onClick={() => navigate('/akademik-kadro')}
                size="small"
                sx={{
                    position: 'absolute', top: 10, left: 10,
                    color: 'white', bgcolor: 'rgba(255,255,255,0.2)', 
                    backdropFilter: 'blur(4px)', textTransform: 'none',
                    borderRadius: 2, px: 1.5, py: 0.5, fontSize: '0.8rem',
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' }
                }}
            >
                Geri
            </Button>
        </Box>

        {/* --- 2. AVATAR  --- */}
        <Box sx={{ position: 'absolute', top: 110, left: '50%', transform: 'translate(-50%, -50%)', zIndex: 2 }}>
            <Avatar 
                sx={{ 
                    width: 100, height: 100, 
                    bgcolor: 'white', color: themeColor, 
                    fontSize: '2.5rem', fontWeight: '800',
                    border: '5px solid white',
                    boxShadow: '0 3px 8px rgba(0,0,0,0.1)'
                }}
            >
                {prof.first_name ? prof.first_name[0] : ''}{prof.last_name ? prof.last_name[0] : ''}
            </Avatar>
        </Box>

        {/* --- 3. İÇERİK --- */}
        <Box sx={{ mt: 6, p: 3, pt: 1 }}> 
            
            {/* İSİM & BÖLÜM */}
            <Box textAlign="center" mb={3}>
                <Typography variant="h6" fontWeight="800" color="#222" gutterBottom sx={{ lineHeight: 1.2 }}>
                    {prof.title} {prof.first_name} {prof.last_name}
                </Typography>
                
                <Chip 
                    label={prof.department_name} 
                    icon={<SchoolIcon fontSize="small" style={{ color: themeColor }} />} 
                    size="small"
                    sx={{ bgcolor: '#e3f2fd', color: themeColor, fontWeight: 'bold', fontSize: '0.75rem', height: 24 }} 
                />
            </Box>

            <Divider sx={{ mb: 2.5, opacity: 0.6 }} />

            {/* --- 4. BİLGİLER (COMPACT STACK) --- */}
            <Stack spacing={1.5} sx={{ bgcolor: '#f8f9fa', p: 2, borderRadius: 2 }}>
                
                <InfoRow 
                    icon={<EmailIcon />} 
                    label="E-Posta Adresi" 
                    value={prof.email} 
                />

                <InfoRow 
                    icon={<PhoneIcon />} 
                    label="Telefon (Dahili)" 
                    value={prof.phone_number} 
                />

                <InfoRow 
                    icon={<MeetingRoomIcon />} 
                    label="Oda Numarası" 
                    value={prof.office_number} 
                />
                
            </Stack>

        </Box>
      </Paper>
    </Box>
  );
}

export default AkademisyenDetay;