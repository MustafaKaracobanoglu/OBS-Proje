import React, { useEffect, useState } from 'react';
import { 
  Container, Typography, Paper, Table, TableBody, TableCell, 
  TableContainer, TableHead, TableRow, Button, Dialog, 
  DialogTitle, DialogContent, DialogActions, TextField, 
  FormControl, InputLabel, Select, MenuItem, Box, Chip, 
  FormControlLabel, Switch, IconButton, InputAdornment, Tooltip, CircularProgress,
  TablePagination, useTheme 
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import PeopleIcon from '@mui/icons-material/People';
import SearchIcon from '@mui/icons-material/Search';
import ClassIcon from '@mui/icons-material/Class';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import TableViewIcon from '@mui/icons-material/TableView';

import * as XLSX from 'xlsx';

import { 
  getCourses, getDepartments, addCourse, deleteCourse, updateCourse,
  getUserRole, getRegistrationStatus, toggleRegistrationPeriod, 
  getStudentsByCourse, getAdminProfessors, addExamResult 
} from '../services/api';
import { useToast } from '../context/ToastContext';

function Dersler() {
  const theme = useTheme();
  const { showToast } = useToast();

  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [allProfessors, setAllProfessors] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [isRegActive, setIsRegActive] = useState(false);

  // --- SAYFALAMA STATE ---
  const [page, setPage] = useState(0); 
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCourses, setTotalCourses] = useState(0);

  // --- MODAL STATE (Admin Kontrolü İçin) ---
  const [openStudentList, setOpenStudentList] = useState(false);
  const [selectedCourseStudents, setSelectedCourseStudents] = useState([]);
  const [currentCourseName, setCurrentCourseName] = useState("");
  const [currentCourseId, setCurrentCourseId] = useState(null);
  const [gradeInputs, setGradeInputs] = useState({});

  const [editData, setEditData] = useState({}); 

  const roleId = getUserRole();
  const isAdmin = roleId === 1; 
  

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [credits, setCredits] = useState("");
  const [selectedDept, setSelectedDept] = useState("");

  // --- VERİ ÇEKME ---
  const verileriYukle = async () => {
    try {
      setLoading(true);
      const [coursesData, deptsData, statusData, profsData] = await Promise.all([
          getCourses(page + 1, rowsPerPage), 
          getDepartments(), 
          getRegistrationStatus(),
          isAdmin ? getAdminProfessors(1, 1000) : Promise.resolve({ professors: [] })
      ]);
      
      setCourses(coursesData.courses); 
      setTotalCourses(coursesData.total); 
      
      setDepartments(deptsData);
      setAllProfessors(profsData.professors || []);
      setIsRegActive(statusData);
      setLoading(false);
    } catch (err) {
      setLoading(false);
    }
  };

  useEffect(() => { verileriYukle(); }, [page, rowsPerPage]);

  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // --- ADMIN İŞLEMLERİ ---
  const handleSave = async () => {
    if(!selectedDept) { showToast("Lütfen bir bölüm seçiniz!", "warning"); return; }
    try {
      await addCourse({ course_code: code, course_name: name, credits: parseInt(credits), department_id: selectedDept, professor_id: null });
      setCode(""); setName(""); setCredits(""); setSelectedDept(""); setOpen(false); verileriYukle(); 
      showToast("Ders oluşturuldu.", "success");
    } catch (err) { showToast("Hata oluştu!", "error"); }
  };

  const handleOpenEdit = (course) => {
    setEditData({
        id: course.id, course_code: course.course_code, course_name: course.course_name,
        credits: course.credits, quota: course.quota,
        professor_id: course.professor_id || "", department_id: course.department_id
    });
    setOpenEdit(true);
  };

  const handleUpdate = async () => {
    try { await updateCourse(editData.id, editData); setOpenEdit(false); verileriYukle(); showToast("Ders güncellendi.", "success"); } catch(err) { showToast("Güncelleme hatası.", "error"); }
  };

  const handleDelete = async (id) => {
      if(window.confirm("Dersi silmek istediğinize emin misiniz?")) {
          try { await deleteCourse(id); verileriYukle(); showToast("Ders silindi.", "info"); } catch(err) { showToast("Silinemedi.", "error"); }
      }
  };

  const handleTogglePeriod = async (event) => {
    const newStatus = event.target.checked;
    const oldStatus = !newStatus;
    setIsRegActive(newStatus); 

    try {
      await toggleRegistrationPeriod(newStatus);
      showToast(newStatus ? "Dönem BAŞLATILDI." : "Dönem KAPATILDI.", "info");
    } catch (err) {
      setIsRegActive(oldStatus); // Rollback
      showToast("İşlem başarısız.", "error");
    }
  };

  // --- LİSTELEME VE EXCEL (ADMIN) ---
  const handleViewStudents = async (course) => {
    setCurrentCourseName(course.course_name);
    setCurrentCourseId(course.id);
    setOpenStudentList(true);
    setGradeInputs({}); 
    try {
        const students = await getStudentsByCourse(course.id);
        setSelectedCourseStudents(students);
    } catch (err) { showToast("Liste alınamadı.", "error"); }
  };

  const handleExportExcel = () => {
    if (selectedCourseStudents.length === 0) { showToast("Listede öğrenci yok.", "warning"); return; }
    const dataToExport = selectedCourseStudents.map(st => ({
        "Okul Numarası": st.school_no, "Ad Soyad": st.name, "Ders": currentCourseName,
        "Vize 1": st.grades['Vize 1'], "Final": st.grades['Final']
    }));
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Ogrenci_Listesi");
    XLSX.writeFile(wb, `${currentCourseName}_Listesi.xlsx`);
    showToast("Excel indirildi.", "success");
  };

  // Admin not düzeltmesi gerekirse diye bırakıldı (Opsiyonel)
  const handleGradeChange = (studentId, type, value) => {
    if (value === "" || value.toUpperCase() === 'G' || /^\d+$/.test(value)) {
         setGradeInputs(prev => ({ ...prev, [`${studentId}-${type}`]: value.toUpperCase() === 'G' ? 'G' : value }));
    }
  };

  const saveGrade = async (student, type) => {
    let val = gradeInputs[`${student.student_id}-${type}`];
    if (val === undefined || val === "") return;
    let payloadGrade = val === 'G' ? -1 : parseFloat(val);
    try {
        await addExamResult(currentCourseId, student.student_id, type, payloadGrade);
        showToast("Not Güncellendi (Admin)", "success"); 
    } catch(err) { showToast("Hata oluştu.", "error"); }
  };

  const getDisplayValue = (studentId, type, originalValue) => {
      if (gradeInputs[`${studentId}-${type}`] !== undefined) return gradeInputs[`${studentId}-${type}`];
      if (originalValue === -1) return 'G';
      return originalValue;
  };

  const filteredCourses = courses.filter(c => c.course_name.toLowerCase().includes(searchTerm.toLowerCase()) || c.course_code.toLowerCase().includes(searchTerm.toLowerCase()));

  if (loading) return <Container sx={{ mt: 4, textAlign: 'center' }}><CircularProgress /></Container>;

  return (
    <Container sx={{ mt: 4, pb: 5 }} maxWidth="xl">
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Typography variant="h4" color="primary">Ders Yönetimi</Typography>
        <Box display="flex" alignItems="center" gap={2}>
            {isAdmin && (
                <FormControlLabel control={<Switch checked={isRegActive} onChange={handleTogglePeriod} color="secondary" />} label={isRegActive ? "Kayıtlar: AÇIK" : "Kayıtlar: KAPALI"} sx={{ border: `1px solid ${theme.palette.divider}`, borderRadius: 2, pr: 2, pl: 1, mr: 0, bgcolor: isRegActive ? 'rgba(245, 158, 11, 0.1)' : 'transparent' }} />
            )}
            {isAdmin && (<Button variant="contained" color="secondary" startIcon={<AddIcon />} onClick={() => setOpen(true)}>Yeni Ders</Button>)}
        </Box>
      </Box>

      <Paper sx={{ p: 2, mb: 3, bgcolor: 'background.paper', border: `1px solid ${theme.palette.divider}` }}>
        <TextField fullWidth size="small" variant="outlined" placeholder="Ders Kodu veya Adı ile ara..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} InputProps={{ startAdornment: (<InputAdornment position="start"><SearchIcon color="action" /></InputAdornment>) }} />
      </Paper>

      <TableContainer component={Paper} sx={{ boxShadow: 3 }}>
        <Table sx={{ minWidth: 700 }}>
          <TableHead sx={{ bgcolor: 'primary.main' }}>
            <TableRow>
              <TableCell sx={{ color: 'primary.contrastText' }}>Kod</TableCell>
              <TableCell sx={{ color: 'primary.contrastText' }}>Ders Adı</TableCell>
              <TableCell sx={{ color: 'primary.contrastText' }}>Akademisyen</TableCell>
              <TableCell sx={{ color: 'primary.contrastText' }}>Bölüm</TableCell>
              <TableCell align="center" sx={{ color: 'primary.contrastText' }}>Kredi / Kontenjan</TableCell>
              {isAdmin && <TableCell align="right" sx={{ color: 'primary.contrastText' }}>İşlemler</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredCourses.map((course) => (
                <TableRow key={course.id} hover>
                    <TableCell>
                        <Chip icon={<ClassIcon style={{fontSize: 16}} />} label={course.course_code} size="small" color="secondary" variant="outlined" />
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: 'text.primary' }}>{course.course_name}</TableCell>
                    <TableCell sx={{ color: 'text.secondary', fontStyle: 'italic' }}>{course.professor_name || "Atanmamış"}</TableCell>
                    <TableCell sx={{ color: 'text.secondary' }}>{departments.find(d => d.id === course.department_id)?.department_name || "-"}</TableCell>
                    <TableCell align="center">
                        <Box display="flex" gap={1} justifyContent="center">
                            <Chip label={course.credits} size="small" />
                            <Chip label={course.quota} size="small" variant="outlined" color={course.quota > 0 ? "default" : "error"} />
                        </Box>
                    </TableCell>
                    
                    {/* SADECE ADMIN İÇİN İŞLEMLER */}
                    {isAdmin && (
                        <TableCell align="right">
                            <Box display="flex" justifyContent="flex-end" gap={1}>
                                <Tooltip title="Öğrenci Listesi ve Kontrol">
                                    <Button variant="outlined" size="small" color="secondary" sx={{ minWidth: 0, p: 1 }} onClick={() => handleViewStudents(course)}>
                                        <PeopleIcon fontSize="small" />
                                    </Button>
                                </Tooltip>
                                <IconButton size="small" color="primary" onClick={() => handleOpenEdit(course)}><EditIcon fontSize="small" /></IconButton>
                                <IconButton size="small" color="error" onClick={() => handleDelete(course.id)}><DeleteIcon fontSize="small" /></IconButton>
                            </Box>
                        </TableCell>
                    )}
                </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        rowsPerPageOptions={[10, 20, 50]}
        component="div"
        count={totalCourses}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        labelRowsPerPage="Sayfa başına:"
      />

      {/* --- YENİ DERS EKLEME --- */}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Yeni Ders Ekle</DialogTitle>
        <DialogContent>
            <Box mt={1} display="flex" flexDirection="column" gap={2}>
              <TextField label="Kod" fullWidth variant="filled" value={code} onChange={(e) => setCode(e.target.value)} />
              <TextField label="Ad" fullWidth variant="filled" value={name} onChange={(e) => setName(e.target.value)} />
              <TextField label="Kredi" type="number" fullWidth variant="filled" value={credits} onChange={(e) => setCredits(e.target.value)} />
              <FormControl fullWidth variant="filled">
                <InputLabel>Bölüm</InputLabel>
                <Select value={selectedDept} label="Bölüm" onChange={(e)=>setSelectedDept(e.target.value)}>{departments.map(d=><MenuItem value={d.id} key={d.id}>{d.department_name}</MenuItem>)}</Select>
              </FormControl>
            </Box>
        </DialogContent>
        <DialogActions><Button onClick={()=>setOpen(false)} color="error">İptal</Button><Button onClick={handleSave} variant="contained" color="secondary">Kaydet</Button></DialogActions>
      </Dialog>

      {/* --- DERS DÜZENLEME --- */}
      <Dialog open={openEdit} onClose={() => setOpenEdit(false)} fullWidth maxWidth="sm">
        <DialogTitle>Dersi Düzenle</DialogTitle>
        <DialogContent>
            <Box display="flex" gap={2} mt={1}><TextField label="Kod" fullWidth value={editData.course_code} onChange={(e) => setEditData({...editData, course_code: e.target.value})} variant="filled" /><TextField label="Ad" fullWidth value={editData.course_name} onChange={(e) => setEditData({...editData, course_name: e.target.value})} variant="filled" /></Box>
            <Box display="flex" gap={2} mt={2}><TextField label="Kredi" type="number" fullWidth value={editData.credits} onChange={(e) => setEditData({...editData, credits: e.target.value})} variant="filled" /><TextField label="Kontenjan" type="number" fullWidth value={editData.quota} onChange={(e) => setEditData({...editData, quota: e.target.value})} variant="filled" /></Box>
            <FormControl fullWidth margin="normal" variant="filled"><InputLabel>Dersi Veren Hoca</InputLabel><Select value={editData.professor_id || ""} label="Dersi Veren Hoca" onChange={(e) => setEditData({...editData, professor_id: e.target.value})}><MenuItem value={-1}><em>-- Atanmamış --</em></MenuItem>{allProfessors.map(p => (<MenuItem key={p.id} value={p.id}>{p.title} {p.first_name} {p.last_name} ({p.department_name})</MenuItem>))}</Select></FormControl>
        </DialogContent>
        <DialogActions><Button onClick={() => setOpenEdit(false)} color="error">İptal</Button><Button onClick={handleUpdate} variant="contained" color="secondary">Güncelle</Button></DialogActions>
      </Dialog>

      {/* --- ÖĞRENCİ LİSTESİ MODALI (ADMIN KONTROLÜ) --- */}
      <Dialog open={openStudentList} onClose={() => setOpenStudentList(false)} fullWidth maxWidth="lg">
        <DialogTitle>
            <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography variant="h6" color="secondary">{currentCourseName} - Not Çizelgesi (Admin Görünümü)</Typography>
                <Button variant="outlined" color="success" size="small" startIcon={<TableViewIcon />} onClick={handleExportExcel}>Excel</Button>
            </Box>
        </DialogTitle>
        <DialogContent dividers sx={{ bgcolor: 'background.default' }}>
            {selectedCourseStudents.length === 0 ? (
                <Typography sx={{ p: 2, fontStyle: 'italic', textAlign: 'center', color: 'text.secondary' }}>Öğrenci yok.</Typography>
            ) : (
                <TableContainer component={Paper} variant="outlined" sx={{ bgcolor: 'background.paper' }}>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>No</TableCell>
                                <TableCell>Ad Soyad</TableCell>
                                <TableCell align="center">Vize 1</TableCell>
                                <TableCell align="center">Vize 2</TableCell>
                                <TableCell align="center">Final</TableCell>
                                <TableCell align="center">Büt</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {selectedCourseStudents.map((st) => (
                                <TableRow key={st.student_id}>
                                    <TableCell>{st.school_no}</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>{st.name}</TableCell>
                                    {['Vize 1', 'Vize 2', 'Final', 'Büt'].map(type => (
                                        <TableCell key={type} align="center" sx={{ width: '120px' }}>
                                            <TextField 
                                                variant="filled" size="small" type="text" color="secondary"
                                                value={getDisplayValue(st.student_id, type, st.grades[type])}
                                                onChange={(e) => handleGradeChange(st.student_id, type, e.target.value)}
                                                InputProps={{
                                                    endAdornment: (<InputAdornment position="end"><IconButton size="small" color="secondary" onClick={() => saveGrade(st, type)}><SaveIcon fontSize="small" /></IconButton></InputAdornment>),
                                                    disableUnderline: true,
                                                }}
                                                sx={{ input: { textAlign: 'center', color: 'text.primary' }, backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
                                            />
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}
        </DialogContent>
        <DialogActions><Button onClick={() => setOpenStudentList(false)} color="secondary">Kapat</Button></DialogActions>
      </Dialog>
    </Container>
  );
}

export default Dersler;