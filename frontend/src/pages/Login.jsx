import React, { useState } from 'react';
import { 
  Box, TextField, Button, Typography, Paper, Alert, Avatar, 
  CssBaseline, InputAdornment, IconButton, CircularProgress 
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../services/api'; 
import PersonIcon from '@mui/icons-material/Person';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';

function Login() {
  const navigate = useNavigate();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  
  const mainColor = '#0d47a1'; 

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const data = await loginUser(email, password);
      localStorage.setItem('token', data.token);
      localStorage.setItem('userEmail', email);
      window.location.href = "/"; 
    } catch (err) {
      if (err.response && err.response.data) { 
          setError(err.response.data.error || "Giriş başarısız."); 
      } else { 
          setError("Sunucuya bağlanılamadı!"); 
      }
      setLoading(false);
    }
  };

  return (
    <Box 
        sx={{ 
            width: '100vw', 
            height: '100vh', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            backgroundColor: mainColor, 
            overflow: 'hidden'
        }}
    >
        <CssBaseline />

        <Paper 
            elevation={12} 
            sx={{ 
                width: '100%',
                maxWidth: '400px', 
                p: 5, 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                borderRadius: 2, 
                bgcolor: '#ffffff'
            }}
        >
            {/* --- LOGO VE SİSTEM ADI --- */}
            <Avatar sx={{ m: 1, bgcolor: mainColor, width: 56, height: 56 }}>
                <PersonIcon fontSize="large" />
            </Avatar>
            
            <Typography component="h1" variant="h4" sx={{ mt: 1, fontWeight: 'bold', color: '#333', letterSpacing: '1px' }}>
                OBS
            </Typography>
            
            <Typography variant="caption" sx={{ mb: 3, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '2px' }}>
                Giriş Paneli
            </Typography>

            {/* --- HATA MESAJI --- */}
            {error && (
                <Alert severity="error" sx={{ mb: 3, width: '100%', fontSize: '0.875rem' }}>
                    {error}
                </Alert>
            )}

            {/* --- FORM --- */}
            <Box component="form" onSubmit={handleLogin} sx={{ width: '100%' }}>
                
                <TextField 
                    margin="normal" 
                    required 
                    fullWidth 
                    id="email" 
                    label="Kullanıcı Adı" 
                    name="email" 
                    autoComplete="email" 
                    autoFocus 
                    value={email} 
                    onChange={(e) => { setEmail(e.target.value); setError(false); }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <EmailIcon sx={{ color: mainColor }} />
                            </InputAdornment>
                        ),
                    }}
                    sx={{ mb: 2 }}
                />
                
                <TextField 
                    margin="normal" 
                    required 
                    fullWidth 
                    name="password" 
                    label="Şifre" 
                    type={showPassword ? 'text' : 'password'} 
                    id="password" 
                    autoComplete="current-password" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <LockIcon sx={{ color: mainColor }} />
                            </InputAdornment>
                        ),
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton
                                    onClick={() => setShowPassword(!showPassword)}
                                    edge="end"
                                >
                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                                </IconButton>
                            </InputAdornment>
                        )
                    }}
                    sx={{ mb: 3 }}
                />

                <Button 
                    type="submit" 
                    fullWidth 
                    variant="contained" 
                    size="large" 
                    disabled={loading} 
                    sx={{ 
                        py: 1.5, 
                        fontWeight: 'bold', 
                        fontSize: '1rem',
                        bgcolor: mainColor, 
                        borderRadius: 1,
                        textTransform: 'none',
                        boxShadow: 'none',
                        '&:hover': {
                            bgcolor: '#002171', 
                            boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                        } 
                    }}
                >
                    {loading ? <CircularProgress size={24} color="inherit" /> : "GİRİŞ YAP"}
                </Button>
            </Box>
        </Paper>
    </Box>
  );
}

export default Login;