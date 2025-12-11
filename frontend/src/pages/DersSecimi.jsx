import React, { useEffect, useState } from 'react';
import { 
  Container, Typography, Grid, Paper, Button, 
  Alert, CircularProgress, Chip, Box, Table, TableBody, 
  TableCell, TableContainer, TableHead, TableRow, IconButton, Tooltip, useTheme 
} from '@mui/material';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import RemoveCircleIcon from '@mui/icons-material/RemoveCircle';
import ClassIcon from '@mui/icons-material/Class';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline'; // İkon importu
import { 
  getCourses, getMyCourses, enrollCourse, dropCourse, 
  getRegistrationStatus, getDepartments, getMyProfile 
} from '../services/api';
import { useToast } from '../context/ToastContext';

function DersSecimi() {
  const theme = useTheme();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [isPeriodActive, setIsPeriodActive] = useState(false);
  
  const [allCourses, setAllCourses] = useState([]); 
  const [myCourses, setMyCourses] = useState([]);   
  const [departments, setDepartments] = useState([]);
  const [studentDeptId, setStudentDeptId] = useState(null); 

  const totalCredits = myCourses.reduce((sum, item) => sum + item.credits, 0);

  const loadData = async () => {
    try {
      setLoading(true);
      const active = await getRegistrationStatus();
      setIsPeriodActive(active);

      if (active) {
        const [coursesData, myCoursesData, deptData, profileData] = await Promise.all([
          getCourses(1, 1000), 
          getMyCourses(), 
          getDepartments(), 
          getMyProfile()
        ]);
        
        setAllCourses(coursesData.courses || []); 
        
        setMyCourses(myCoursesData);
        setDepartments(deptData);
        if (profileData.details && profileData.details.department_id) {
            setStudentDeptId(profileData.details.department_id);
        }
      }
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleEnroll = async (courseId) => {
    try {
      await enrollCourse(courseId);
      showToast("Ders eklendi.", "success");
      loadData(); 
    } catch (err) { showToast(err.response?.data?.error || "Eklenemedi", "error"); }
  };

  const handleDrop = async (courseId) => {
    if(window.confirm("Dersi bırakmak istediğinize emin misiniz?")) {
      try {
        await dropCourse(courseId);
        loadData();
        showToast("Ders bırakıldı.", "info");
      } catch (err) { showToast("Hata oluştu.", "error"); }
    }
  };

  const isAlreadyTaken = (courseId) => {
    return myCourses.some(c => c.course_id === courseId);
  };

  if (loading) return <Container sx={{ mt: 5, textAlign: 'center' }}><CircularProgress /></Container>;

  // --- SENARYO 1: DÖNEM KAPALI (Uyarı ve Açıklama Gösterilir, Buton Yok) ---
  if (!isPeriodActive) {
    return (
      <Container sx={{ textAlign: 'center', mt: 10 }}>
        
        {/* İKON */}
        <Box sx={{ color: 'text.secondary', mb: 2 }}>
          <ErrorOutlineIcon sx={{ fontSize: 100, color: theme.palette.warning.main }} />
        </Box>
        
        {/* ANA UYARI BAŞLIĞI */}
        <Typography variant="h4" gutterBottom fontWeight="bold" color="warning.main">
          Ders Kayıt Dönemi Şu An Aktif Değil.
        </Typography>
        
        {/* DETAY MESAJI (Korundu) */}
        <Typography variant="body1" sx={{ mb: 4, maxWidth: 500, mx: 'auto' }}>
          İşlem yapabilmek için lütfen yeni dönemin açılmasını bekleyiniz.
        </Typography>

        {/* BUTON KALDIRILDI */}
        
      </Container>
    );
  }

  // --- FİLTRELEME ---
  const filteredCourses = allCourses.filter(course => course.department_id === studentDeptId);

  // --- SENARYO 2: DÖNEM AÇIK (TABLO GÖRÜNÜMÜ) ---
  return (
    // mt:3 ile sayfa içeriği yukarı çekildi
    <Container sx={{ mt: 3, pb: 5 }} maxWidth="lg">
      
      {/* BAŞLIK ALANI KOMPLE KALDIRILDI */}
      
      {/* İÇERİK GRİDİ (Artık en üstte başlıyor) */}
      <Grid container spacing={4} justifyContent="center">
        
        {/* SOL TARAFA: AÇILAN DERSLER (Geniş Alan) */}
        <Grid item xs={12} lg={8}>
          <Paper sx={{ border: `1px solid ${theme.palette.divider}`, overflow: 'hidden' }}>
            <Box sx={{ p: 2, bgcolor: 'primary.main', color: 'primary.contrastText' }}>
                <Typography variant="subtitle1" fontWeight="bold">Bölüm Dersleri</Typography>
            </Box>
            
            <TableContainer sx={{ maxHeight: 600 }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>KOD</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>DERS ADI</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>HOCA</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 'bold' }}>KR</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 'bold' }}>KOTA</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 'bold' }}>İŞLEM</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredCourses.length === 0 ? (
                      <TableRow><TableCell colSpan={6} align="center" sx={{ py: 3, color: 'text.secondary' }}>Bölümünüze ait açılan ders bulunamadı.</TableCell></TableRow>
                    ) : (
                      filteredCourses.map((course) => {
                        const taken = isAlreadyTaken(course.id);
                        const isFull = course.quota <= 0;
                        return (
                          <TableRow key={course.id} hover>
                             <TableCell>
                                 <Chip label={course.course_code} size="small" variant="outlined" color="primary" />
                             </TableCell>
                             <TableCell sx={{ fontWeight: 500 }}>{course.course_name}</TableCell>
                             <TableCell sx={{ color: 'text.secondary', fontSize: '0.85rem', fontStyle: 'italic' }}>{course.professor_name}</TableCell>
                             <TableCell align="center">{course.credits}</TableCell>
                             <TableCell align="center">
                                 <Chip 
                                      label={course.quota} 
                                      size="small" 
                                      color={isFull ? "error" : "default"} 
                                      variant={isFull ? "filled" : "outlined"}
                                 />
                             </TableCell>
                             <TableCell align="center">
                                {taken ? <Chip label="Seçildi" color="success" size="small" icon={<AddCircleIcon />} /> : 
                                  <Button variant="contained" size="small" color="primary" disabled={isFull} startIcon={<AddCircleIcon />} onClick={() => handleEnroll(course.id)} sx={{ borderRadius: 20, boxShadow: 'none' }}>
                                      {isFull ? "Dolu" : "Ekle"}
                                  </Button>
                                }
                             </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        {/* SAĞ TARAF: SEÇTİKLERİM (Dar Alan) */}
        <Grid item xs={12} lg={4}>
          <Paper sx={{ border: `1px solid ${theme.palette.secondary.main}`, position: 'sticky', top: 20 }}>
            <Box sx={{ p: 2, bgcolor: 'rgba(245, 158, 11, 0.1)', borderBottom: `1px solid ${theme.palette.secondary.main}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="subtitle1" fontWeight="bold" color="secondary.main">Programım</Typography>
                <Chip label={`${myCourses.length} Ders`} color="secondary" size="small" />
            </Box>

            <TableContainer>
                <Table size="small">
                    <TableBody>
                        {myCourses.length === 0 ? <TableRow><TableCell colSpan={3} align="center" sx={{ py: 4, color: 'text.secondary' }}>Listeniz boş.</TableCell></TableRow> : myCourses.map((mc) => (
                            <TableRow key={mc.registration_id}>
                                <TableCell sx={{ fontWeight: 'bold' }}>{mc.course_code}</TableCell>
                                <TableCell sx={{ fontSize: '0.85rem' }}>{mc.course_name}</TableCell>
                                <TableCell align="right">
                                    <Tooltip title="Dersi Bırak">
                                        <IconButton size="small" color="error" onClick={() => handleDrop(mc.course_id)}>
                                            <RemoveCircleIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            
            <Box sx={{ p: 2, textAlign: 'right', borderTop: `1px solid ${theme.palette.divider}` }}>
                <Typography variant="subtitle2" color="text.primary">
                    Toplam Kredi: <span style={{color: theme.palette.secondary.main, fontSize: '1.2em', fontWeight: 'bold'}}>{totalCredits}</span>
                </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}

export default DersSecimi;