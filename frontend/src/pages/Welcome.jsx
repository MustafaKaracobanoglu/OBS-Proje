import React from 'react';
import { Container, Paper, Typography, Button, Box } from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning'; 
import LoginIcon from '@mui/icons-material/Login';
import { Navigate, useNavigate } from 'react-router-dom';

function Welcome() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  // EĞER ZATEN GİRİŞ YAPMIŞSA, DİREKT HOME'A AT
  if (token) {
    return <Navigate to="/home" replace />;
  }

  return (
    <Container 
        maxWidth="xs" 
        sx={{ 
            minHeight: '80vh', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center' 
        }}
    >
        <Paper 
            elevation={6}
            sx={{ 
                p: 5, 
                width: '100%',
                borderRadius: 4,
                textAlign: 'center',
                bgcolor: '#0d47a1', 
                color: 'white',      
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 3
            }}
        >
            <WarningIcon sx={{ fontSize: 100, color: '#d2780aff' }} />
            
            <Typography variant="h5" fontWeight="bold">
                Öğrenci Bilgi Sistemi
            </Typography>
            
            <Typography variant="body1"> 
                Ders kayıtları, sınav sonuçları ve duyurulara erişmek için lütfen sisteme giriş yapınız.
            </Typography>

        </Paper>
    </Container>
  );
}

export default Welcome;