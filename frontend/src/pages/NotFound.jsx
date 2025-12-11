import React from 'react';
import { Container, Typography, Button, Box } from '@mui/material';
import { Link } from 'react-router-dom';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

function NotFound() {
  return (
    <Container sx={{ textAlign: 'center', mt: 10 }}>
      <Box sx={{ color: 'text.secondary', mb: 2 }}>
        <ErrorOutlineIcon sx={{ fontSize: 100, color: '#ff9800' }} />
      </Box>
      
      <Typography variant="h2" gutterBottom fontWeight="bold">
        404
      </Typography>
      
      <Typography variant="h5" gutterBottom>
        Aradığınız sayfa bulunamadı.
      </Typography>
      
      <Typography variant="body1" sx={{ mb: 4, maxWidth: 500, mx: 'auto' }}>
        Gitmek istediğiniz adres değişmiş, silinmiş veya hiç var olmamış olabilir. 
        Endişelenmeyin, ana sayfaya dönebilirsiniz.
      </Typography>

      <Button 
        variant="contained" 
        size="large" 
        component={Link} 
        to="/"
      >
        Ana Sayfaya Dön
      </Button>
    </Container>
  );
}

export default NotFound;