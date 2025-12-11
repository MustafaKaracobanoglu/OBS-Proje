import React from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom'; 
import Navbar from './components/Navbar';
import Container from '@mui/material/Container';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Footer from './components/Footer';
import { ToastProvider } from './context/ToastContext';

// Rol Kontrolü için API fonksiyonu
import { getUserRole } from './services/api'; 

// Sayfalar
import Welcome from './pages/Welcome';
import Login from './pages/Login';
import Home from './pages/Home';
import Profil from './pages/Profil'; 
import Duyurular from './pages/Duyurular';
import Sinavlar from './pages/Sinavlar';
import Dersler from './pages/Dersler';
import Ogrenciler from './pages/Ogrenciler';
import Bolumler from './pages/Bolumler';
import Akademisyenler from './pages/Akademisyenler';
import DersSecimi from './pages/DersSecimi';
import AkademikKadro from './pages/AkademikKadro';
import AkademisyenDetay from './pages/AkademisyenDetay';
import Notlarim from './pages/Notlarim';
import NotFound from './pages/NotFound';


const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('token');
  const userRole = getUserRole(); // 1: Admin, 2: Hoca, 3: Öğrenci

  // 1. Giriş Yapmamışsa -> Logine at
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // 2. Giriş yapmış ama YETKİSİ YOKSA -> Ana Sayfaya at
  // (allowedRoles tanımlıysa ve kullanıcının rolü içinde yoksa)
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    return <Navigate to="/" replace />;
  }

  // 3. Her şey yolundaysa -> Sayfayı göster
  return children;
};

function App() {
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';

  return (
    <ToastProvider>
      <CssBaseline />
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: '#f5f5f5' }}>
        
        {!isLoginPage && <Navbar />}
        
        <Container 
            component="main" 
            maxWidth={isLoginPage ? false : "xl"} 
            disableGutters={isLoginPage}
            sx={{ 
                mt: isLoginPage ? 0 : 4, 
                mb: isLoginPage ? 0 : 4, 
                flexGrow: 1,
                display: 'flex',           
                flexDirection: 'column'    
            }}
        >
          <Routes>
            {/* HERKESE AÇIK (Giriş yapmadan görülebilir) */}
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Welcome />} />

            {/* --- 1. HERKES (Giriş yapmış Admin, Hoca, Öğrenci) --- */}
            <Route path="/home" element={<ProtectedRoute allowedRoles={[1, 2, 3]}><Home /></ProtectedRoute>} />
            <Route path="/profil" element={<ProtectedRoute allowedRoles={[1, 2, 3]}><Profil /></ProtectedRoute>} />
            <Route path="/duyurular" element={<ProtectedRoute allowedRoles={[1, 2, 3]}><Duyurular /></ProtectedRoute>} />
            <Route path="/sinavlar" element={<ProtectedRoute allowedRoles={[1, 2, 3]}><Sinavlar /></ProtectedRoute>} />
            <Route path="/akademik-kadro" element={<ProtectedRoute allowedRoles={[1, 2, 3]}><AkademikKadro /></ProtectedRoute>} />
            <Route path="/akademisyen/:hashedId" element={<ProtectedRoute allowedRoles={[1, 2, 3]}><AkademisyenDetay /></ProtectedRoute>} />

            {/* --- 2. SADECE YÖNETİCİ (Role: 1) --- */}
            {/* Öğrenci URL'den girmeye çalışırsa Ana Sayfaya atılır */}
            <Route path="/bolumler" element={<ProtectedRoute allowedRoles={[1]}><Bolumler /></ProtectedRoute>} />
            <Route path="/dersler" element={<ProtectedRoute allowedRoles={[1]}><Dersler /></ProtectedRoute>} />
            <Route path="/akademisyenler" element={<ProtectedRoute allowedRoles={[1]}><Akademisyenler /></ProtectedRoute>} />

            {/* --- 3. YÖNETİCİ VE HOCA (Role: 1, 2) --- */}
            <Route path="/ogrenciler" element={<ProtectedRoute allowedRoles={[1, 2]}><Ogrenciler /></ProtectedRoute>} />

            {/* --- 4. SADECE ÖĞRENCİ (Role: 3) --- */}
            <Route path="/ders-secimi" element={<ProtectedRoute allowedRoles={[3]}><DersSecimi /></ProtectedRoute>} />
            <Route path="/notlarim" element={<ProtectedRoute allowedRoles={[3]}><Notlarim /></ProtectedRoute>} />

            {/* Sayfa Bulunamadı */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Container>

        {!isLoginPage && <Footer />}
        
      </Box>
    </ToastProvider>
  );
}

export default App;