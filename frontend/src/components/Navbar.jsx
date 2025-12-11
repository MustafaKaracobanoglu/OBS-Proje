import React, { useState, useEffect } from 'react';
import { 
  AppBar, Box, Toolbar, IconButton, Typography, Menu, Container, 
  Avatar, Button, Tooltip, MenuItem, useTheme, Divider, Badge, Drawer, List, ListItem, ListItemButton, ListItemText 
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import SchoolIcon from '@mui/icons-material/School';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
import SettingsIcon from '@mui/icons-material/Settings';
import LoginIcon from '@mui/icons-material/Login';
import NotificationsIcon from '@mui/icons-material/Notifications';
import CloseIcon from '@mui/icons-material/Close';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';

import { Link, useNavigate, useLocation } from 'react-router-dom';
import { getUserRole, logout, getNotifications, markNotificationRead } from '../services/api'; 
import { useToast } from '../context/ToastContext';

const pages = [
  { title: 'Ana Sayfa', path: '/', roles: [1, 2, 3] },
  { title: 'Duyurular', path: '/duyurular', roles: [1, 2, 3] },
  { title: 'Dersler', path: '/dersler', roles: [1] }, 
  { title: 'Bölümler', path: '/bolumler', roles: [1] }, 
  { title: 'Öğrenci İşleri', path: '/ogrenciler', roles: [1, 2] }, 
  { title: 'Notlarım', path: '/notlarim', roles: [3] }, 
  { title: 'Sınavlar', path: '/sinavlar', roles: [1, 2, 3] },
  { title: 'Ders Seçimi', path: '/ders-secimi', roles: [3] },
  { title: 'Akademik Kadro', path: '/akademik-kadro', roles: [3] },  
  { title: 'Akademisyen Kadrosu', path: '/akademisyenler', roles: [1,2] },  
];

function Navbar() {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  
  // ZAMAN HESAPLAMA FONKSİYONU
  const getTimeAgo = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return 'Az önce';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} dk önce`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} saat önce`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} gün önce`;
    return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
  };

  const token = localStorage.getItem('token');
  const isLoggedIn = !!token; 
  const roleId = getUserRole(); 
  
  const [anchorElUser, setAnchorElUser] = useState(null);
  const [anchorElNotif, setAnchorElNotif] = useState(null); 
  const [mobileOpen, setMobileOpen] = useState(false); 
  
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // --- BİLDİRİM ÇEKME (POLLING MEKANİZMASI) ---
  useEffect(() => {
      // Sadece giriş yapmışsa ve ÖĞRENCİ (Role ID: 3) ise çalıştır
      if (isLoggedIn && roleId === 3) {
          
          const fetchNotifs = async () => {
              try {
                  const data = await getNotifications();
                  const notifList = data.notifications || []; 
                  setNotifications(notifList);
                  setUnreadCount(notifList.filter(n => !n.is_read).length);
              } catch (err) { 
              }
          };

          // 1. Sayfa açılır açılmaz çek
          fetchNotifs();

          // 2. Her 10 saniyede bir tekrar çek (Otomatik Güncelleme)
          const intervalId = setInterval(fetchNotifs, 10000);

          // Component kapanırsa sayacı durdur (Temizlik)
          return () => clearInterval(intervalId);
      }
  }, [isLoggedIn, roleId]);

  const handleOpenUserMenu = (event) => setAnchorElUser(event.currentTarget);
  const handleCloseUserMenu = () => setAnchorElUser(null);
  const handleOpenNotifMenu = (event) => setAnchorElNotif(event.currentTarget);
  const handleCloseNotifMenu = () => setAnchorElNotif(null);
  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  const handleLogout = () => {
    logout();
    showToast("Başarıyla çıkış yapıldı.", "success");
    navigate('/login');
  };

  const handleNotificationClick = async (notif) => {
      if (!notif.is_read) {
          try {
              await markNotificationRead(notif.id);
              setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, is_read: true } : n));
              setUnreadCount(prev => Math.max(0, prev - 1));
          } catch(err) { console.error(err); }
      }
      handleCloseNotifMenu();
      navigate('/duyurular'); 
  };

  const allowedPages = isLoggedIn ? pages.filter(page => page.roles.includes(roleId)) : [];
  const navBackground = '#ffffff'; 
  const primaryNavy = '#1a237e'; 
  const hoverNavy = 'rgba(26, 35, 126, 0.08)'; 

  const drawerContent = (
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: '#f8f9fa' }}>
          <Box sx={{ p: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: primaryNavy, color: 'white' }}>
              <Box display="flex" alignItems="center" gap={1}>
                  <SchoolIcon />
                  <Typography variant="h6" fontWeight="bold">OBS Mobil</Typography>
              </Box>
              <IconButton onClick={handleDrawerToggle} sx={{ color: 'white' }}>
                  <CloseIcon />
              </IconButton>
          </Box>
          <Divider />
          <List sx={{ flexGrow: 1, p: 2 }}>
              {allowedPages.map((page) => (
                  <ListItem key={page.path} disablePadding sx={{ mb: 1 }}>
                      <ListItemButton 
                          onClick={() => { handleDrawerToggle(); navigate(page.path); }}
                          sx={{ 
                              borderRadius: 2, 
                              bgcolor: location.pathname === page.path ? 'rgba(26, 35, 126, 0.1)' : 'transparent',
                              color: location.pathname === page.path ? primaryNavy : 'text.primary'
                          }}
                      >
                          <ListItemText primary={page.title} primaryTypographyProps={{ fontWeight: 'bold' }} />
                          <ArrowForwardIosIcon fontSize="small" sx={{ fontSize: 12, opacity: 0.5 }} />
                      </ListItemButton>
                  </ListItem>
              ))}
          </List>
          <Box p={2}>
              <Button fullWidth variant="outlined" color="error" startIcon={<LogoutIcon />} onClick={handleLogout}>
                  Çıkış Yap
              </Button>
          </Box>
      </Box>
  );

  return (
    <>
    <AppBar position="sticky" elevation={0} sx={{ backgroundColor: navBackground, color: theme.palette.text.primary, borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ height: 70 }}>
          
          {/* LOGO */}
          <Box sx={{ display: 'flex', alignItems: 'center', minWidth: { xs: 'auto', md: '200px' } }}>
              <SchoolIcon sx={{ display: { xs: 'none', md: 'flex' }, mr: 1, color: primaryNavy, fontSize: 32 }} />
              <Typography variant="h5" noWrap component={Link} to="/" sx={{ display: { xs: 'none', md: 'flex' }, fontWeight: 800, letterSpacing: '-0.5px', color: primaryNavy, textDecoration: 'none' }}>
                OBS
              </Typography>
              {isLoggedIn && (<IconButton size="large" onClick={handleDrawerToggle} sx={{ display: { xs: 'flex', md: 'none' }, color: primaryNavy, mr: 1 }}><MenuIcon /></IconButton>)}
          </Box>

          <Box sx={{ display: { xs: 'flex', md: 'none' }, flexGrow: 1, alignItems: 'center' }}>
              <SchoolIcon sx={{ mr: 1, color: primaryNavy }} />
              <Typography variant="h6" fontWeight="bold" color={primaryNavy}>OBS</Typography>
          </Box>

          {/* MENÜ LİNKLERİ */}
          <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' }, justifyContent: 'center', gap: 1 }}>
            {isLoggedIn && allowedPages.map((page) => {
                const isActive = location.pathname === page.path;
                return (
                    <Button key={page.path} onClick={() => navigate(page.path)} sx={{ my: 2, px: 2.5, color: isActive ? '#ffffff' : primaryNavy, backgroundColor: isActive ? primaryNavy : 'transparent', fontWeight: isActive ? 'bold' : 'medium', textTransform: 'none', fontSize: '0.95rem', borderRadius: '50px', '&:hover': { backgroundColor: isActive ? '#000051' : hoverNavy, color: isActive ? '#ffffff' : primaryNavy } }}>
                        {page.title}
                    </Button>
                );
            })}
          </Box>

          {/* SAĞ: BİLDİRİM & PROFİL */}
          <Box sx={{ flexGrow: 0, minWidth: { md: '200px' }, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
            {isLoggedIn ? (
                <>
                    {/* --- BİLDİRİM ZİLİ (SADECE ÖĞRENCİLER İÇİN) --- */}
                    {roleId === 3 && ( 
                        <>
                            <Tooltip title="Bildirimler">
                                <IconButton onClick={handleOpenNotifMenu} sx={{ color: primaryNavy }}>
                                    <Badge badgeContent={unreadCount} color="error">
                                        <NotificationsIcon />
                                    </Badge>
                                </IconButton>
                            </Tooltip>

                            <Menu
                                anchorEl={anchorElNotif}
                                open={Boolean(anchorElNotif)}
                                onClose={handleCloseNotifMenu}
                                PaperProps={{ elevation: 4, sx: { width: 320, maxHeight: 400, borderRadius: 3, mt: 1.5 } }}
                                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                            >
                                <Box sx={{ p: 2, borderBottom: '1px solid #eee' }}>
                                    <Typography fontWeight="bold">Bildirimler</Typography>
                                </Box>
                                {notifications.length === 0 ? (
                                    <MenuItem disabled><Typography variant="body2">Bildirim yok.</Typography></MenuItem>
                                ) : (
                                    notifications.map(notif => (
                                        <MenuItem 
                                            key={notif.id} 
                                            onClick={() => handleNotificationClick(notif)}
                                            sx={{ 
                                                whiteSpace: 'normal', 
                                                bgcolor: notif.is_read ? 'transparent' : '#f0f7ff',
                                                borderBottom: '1px solid #f5f5f5',
                                                py: 1.5
                                            }}
                                        >
                                            <Box sx={{ width: '100%' }}>
                                                <Typography variant="body2" fontWeight={notif.is_read ? 'normal' : 'bold'} sx={{ mb: 0.5 }}>
                                                    {notif.message}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'right', fontSize: '0.7rem' }}>
                                                    {getTimeAgo(notif.date)}
                                                </Typography>
                                            </Box>
                                        </MenuItem>
                                    ))
                                )}
                                <Box sx={{ p: 1, borderTop: '1px solid #eee', textAlign: 'center' }}>
                                    <Button size="small" onClick={() => navigate('/duyurular')}>Tümünü Gör</Button>
                                </Box>
                            </Menu>
                        </>
                    )}

                    {/* PROFİL İKONU */}
                    <Box display="flex" alignItems="center" gap={1}>
                        <Tooltip title="Hesap">
                        <IconButton onClick={handleOpenUserMenu} sx={{ p: 0, ml: 1 }}>
                            <Avatar sx={{ bgcolor: primaryNavy, width: 38, height: 38, fontSize: '1rem' }}>
                                <PersonIcon />
                            </Avatar>
                        </IconButton>
                        </Tooltip>
                    </Box>
                    <Menu
                        sx={{ mt: '45px' }}
                        anchorEl={anchorElUser}
                        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                        keepMounted
                        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                        open={Boolean(anchorElUser)}
                        onClose={handleCloseUserMenu}
                        PaperProps={{ elevation: 4, sx: { minWidth: 200, borderRadius: 3 } }}
                    >
                        <Box sx={{ px: 2, py: 1 }}>
                            <Typography variant="subtitle2" fontWeight="bold">Hesabım</Typography>
                            <Typography variant="caption" color="text.secondary">
                                {roleId === 1 ? 'Yönetici' : roleId === 2 ? 'Akademisyen' : 'Öğrenci'}
                            </Typography>
                        </Box>
                        <Divider />
                        <MenuItem onClick={() => { handleCloseUserMenu(); navigate('/profil'); }}>
                            <SettingsIcon fontSize="small" sx={{ mr: 1.5, color: 'text.secondary' }} />
                            Şifre Değiştir
                        </MenuItem>
                        <MenuItem onClick={handleLogout} sx={{ color: 'error.main', fontWeight: 'bold' }}>
                            <LogoutIcon fontSize="small" sx={{ mr: 1.5 }} />
                            Çıkış Yap
                        </MenuItem>
                    </Menu>
                </>
            ) : (
                <Button variant="contained" startIcon={<LoginIcon />} onClick={() => navigate('/login')} sx={{ bgcolor: primaryNavy, color: 'white', fontWeight: 'bold', borderRadius: 2, px: 3, '&:hover': { bgcolor: '#002171' } }}>
                    Giriş Yap
                </Button>
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
    <Drawer variant="temporary" open={mobileOpen} onClose={handleDrawerToggle} ModalProps={{ keepMounted: true }} sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 280 } }}>
        {drawerContent}
    </Drawer>
    </>
  );
}

export default Navbar;