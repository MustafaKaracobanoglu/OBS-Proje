import React from 'react';
import { Box, Container, Typography, Link, IconButton, useTheme } from '@mui/material';
import GitHubIcon from '@mui/icons-material/GitHub';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';

function Footer() {
  const theme = useTheme();

  return (
    <Box
      component="footer"
      sx={{
        py: 1.5,
        px: 2,
        mt: 'auto',
        backgroundColor: theme.palette.mode === 'light' ? '#ffffff' : '#121212',
        borderTop: `1px solid ${theme.palette.divider}`,
        color: theme.palette.text.secondary,
        position: 'relative',
        overflow: 'hidden' 
      }}
    >
      <Container maxWidth="xl">
        <Box 
            display="flex" 
            alignItems="center" 
            justifyContent="space-between" 
            sx={{ 
                position: 'relative', 
                minHeight: '24px',
                flexDirection: { xs: 'column', md: 'row' },
                gap: { xs: 1, md: 0 }
            }}
        >
          
          {/* --- SOL TARA: İLETİŞİM --- */}
          <Box display="flex" gap={3} sx={{ zIndex: 2 }}> 
              <Box display="flex" alignItems="center" gap={0.5}>
                  <EmailIcon sx={{ fontSize: 16, opacity: 0.7 }} />
                  <Link href="mailto:destek@obs.edu.tr" color="inherit" underline="hover" variant="caption">
                      destek@obs.edu.tr
                  </Link>
              </Box>
              <Box display="flex" alignItems="center" gap={0.5}>
                  <PhoneIcon sx={{ fontSize: 16, opacity: 0.7 }} />
                  <Typography variant="caption">
                      +90 (324) 555 55 55
                  </Typography>
              </Box>
          </Box>

          {/* --- MERKEZ: TELİF HAKKI  --- */}
          <Box 
            sx={{ 
                position: { xs: 'relative', md: 'absolute' }, 
                left: { md: '50%' },
                transform: { md: 'translateX(-50%)' }, 
                textAlign: 'center',
                zIndex: 1,
                width: 'max-content' 
            }}
          >
            <Typography variant="caption" sx={{ letterSpacing: '0.5px' }}>
              © {new Date().getFullYear()} Tüm Hakları Saklıdır.
            </Typography>
          </Box>

          {/* --- SAĞ TARAF: SOSYAL --- */}
          <Box sx={{ zIndex: 2 }}>
            <Box display="flex" gap={1}>
                <IconButton size="small" sx={{ p: 0.5, color: 'text.secondary' }}><GitHubIcon sx={{ fontSize: 16 }} /></IconButton>
                <IconButton size="small" sx={{ p: 0.5, color: 'text.secondary' }}><LinkedInIcon sx={{ fontSize: 16 }} /></IconButton>
            </Box>
          </Box>

        </Box>
      </Container>
    </Box>
  );
}

export default Footer;