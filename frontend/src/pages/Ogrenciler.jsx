import React, { useEffect, useState } from 'react';
import {
    Container, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Dialog, DialogTitle, DialogContent, DialogActions, TextField, FormControl, InputLabel, Select, MenuItem,
    IconButton, Chip, Alert, CircularProgress, Box, List, ListItem, ListItemText, Divider, Grid,
    TablePagination, useTheme, Menu, Tooltip
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import PersonIcon from '@mui/icons-material/Person';
import SearchIcon from '@mui/icons-material/Search';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import TableViewIcon from '@mui/icons-material/TableView';
import SaveIcon from '@mui/icons-material/Save';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import InputAdornment from '@mui/material/InputAdornment';

import * as XLSX from 'xlsx';

import {
    getStudents, addStudent, deleteStudent, updateStudent, getDepartments, getUserRole,
    getStudentCoursesAdmin, adminRegisterStudent, adminDropCourse, getCourses,
    getMyTeachingCourses, getStudentsByCourse, addExamResult
} from '../services/api';
import { useToast } from '../context/ToastContext';

function Ogrenciler() {
    const theme = useTheme();
    const { showToast } = useToast();

    const [students, setStudents] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);

    // FİLTRELER
    const [searchTerm, setSearchTerm] = useState("");
    const [filterDept, setFilterDept] = useState("");

    // --- HOCA STATE ---
    const [myCourses, setMyCourses] = useState([]);
    const [selectedCourseId, setSelectedCourseId] = useState("");
    const [courseStudents, setCourseStudents] = useState([]);
    const [gradeInputs, setGradeInputs] = useState({});
    const [anchorEl, setAnchorEl] = useState(null);

    // Hangi satırda işlem yapılıyor? (Focus State)
    const [focusedStudentId, setFocusedStudentId] = useState(null);

    // --- SAYFALAMA STATE ---
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [totalStudents, setTotalStudents] = useState(0);

    // --- MODAL STATE ---
    const [open, setOpen] = useState(false);
    const [openEdit, setOpenEdit] = useState(false);
    const [editData, setEditData] = useState({});

    const [formData, setFormData] = useState({
        password: '', email: '',
        student_id: '', first_name: '', last_name: '', department_id: ''
    });

    const [openCourseModal, setOpenCourseModal] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [studentCourses, setStudentCoursesList] = useState([]);
    const [allCourses, setAllCourses] = useState([]);
    const [courseToAdd, setCourseToAdd] = useState("");

    const roleId = getUserRole();
    const isAdmin = roleId === 1;
    const isProfessor = roleId === 2;

    const verileriYukle = async () => {
        try {
            setLoading(true);
            const depts = await getDepartments();
            setDepartments(depts);

            if (isAdmin) {
                const studentsData = await getStudents(page + 1, rowsPerPage, filterDept);
                setStudents(studentsData.students);
                setTotalStudents(studentsData.total);
            }
            else if (isProfessor) {
                const coursesData = await getMyTeachingCourses();
                setMyCourses(coursesData);
                if (coursesData.length > 0 && !selectedCourseId) {
                    updateCourseSelection(coursesData[0].id);
                }
            }
            setLoading(false);
        } catch (err) {
            setLoading(false);
        }
    };

    useEffect(() => { verileriYukle(); }, [page, rowsPerPage, filterDept]);

    const updateCourseSelection = async (courseId) => {
        setSelectedCourseId(courseId);
        setGradeInputs({});
        setFocusedStudentId(null);
        try {
            const list = await getStudentsByCourse(courseId);
            setCourseStudents(list);
        } catch (err) { showToast("Liste alınamadı.", "error"); }
    };

    const handleCourseChange = (e) => updateCourseSelection(e.target.value);

    // --- HOCA: EXCEL İŞLEMLERİ ---
    const handleExcelMenuOpen = (event) => setAnchorEl(event.currentTarget);
    const handleExcelMenuClose = () => setAnchorEl(null);

    const handleExportGrades = () => {
        if (courseStudents.length === 0) { showToast("Listede öğrenci yok.", "warning"); return; }
        const courseName = myCourses.find(c => c.id === selectedCourseId)?.course_name || "Ders";

        const dataToExport = courseStudents.map(st => ({
            "Okul Numarası": st.school_no,
            "Ad Soyad": st.name,
            "Vize 1": st.grades['Vize 1'] === -1 ? 'G' : st.grades['Vize 1'],
            "Vize 2": st.grades['Vize 2'] === -1 ? 'G' : st.grades['Vize 2'],
            "Final": st.grades['Final'] === -1 ? 'G' : st.grades['Final'],
            "Büt": st.grades['Büt'] === -1 ? 'G' : st.grades['Büt']
        }));

        const ws = XLSX.utils.json_to_sheet(dataToExport);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Not_Listesi");
        XLSX.writeFile(wb, `${courseName}_Not_Listesi.xlsx`);
        handleExcelMenuClose();
        showToast("Not listesi indirildi.", "success");
    };

    const handleExportAttendance = () => {
        if (courseStudents.length === 0) { showToast("Listede öğrenci yok.", "warning"); return; }
        const courseName = myCourses.find(c => c.id === selectedCourseId)?.course_name || "Ders";
        const dataToExport = courseStudents.map(st => ({ "Okul Numarası": st.school_no, "Ad Soyad": st.name, "İmza": "" }));
        const ws = XLSX.utils.json_to_sheet(dataToExport);
        ws['!cols'] = [{ wch: 15 }, { wch: 25 }, { wch: 20 }];
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Yoklama_Listesi");
        XLSX.writeFile(wb, `${courseName}_Yoklama_Listesi.xlsx`);
        handleExcelMenuClose();
        showToast("Yoklama listesi indirildi.", "success");
    };

    // --- HOCA: NOT GİRİŞ İŞLEMLERİ ---
    const handleGradeChange = (studentId, type, value) => {
        // Yazarken o satırı odakla
        setFocusedStudentId(studentId);

        if (value === "" || value.toUpperCase() === 'G' || /^\d+$/.test(value)) {
            setGradeInputs(prev => ({ ...prev, [`${studentId}-${type}`]: value.toUpperCase() === 'G' ? 'G' : value }));
        }
    };

    const handleSaveRow = async (student) => {
        // 1. Önce bu öğrenci için inputlarda bir değişiklik var mı bakalım
        const types = ['Vize 1', 'Vize 2', 'Final', 'Büt'];
        const changes = types.filter(type => gradeInputs[`${student.student_id}-${type}`] !== undefined);

        if (changes.length === 0) {
            showToast("Kaydedilecek yeni bir not girişi yok.", "warning");
            return;
        }

        // 2. ONAY AL
        if (!window.confirm(`${student.name} isimli öğrenci için girilen notları kaydetmek istiyor musunuz?`)) {
            return;
        }

        // 3. Toplu Kayıt İşlemi (Promise.all ile paralel istek)
        try {
            const promises = changes.map(type => {
                let val = gradeInputs[`${student.student_id}-${type}`];
                let payloadGrade = val === 'G' ? -1 : parseFloat(val);
                if (val === "") return null; // Boşsa atla
                return addExamResult(selectedCourseId, student.student_id, type, payloadGrade);
            });

            await Promise.all(promises.filter(p => p !== null));

            showToast("Notlar başarıyla kaydedildi.", "success");


        } catch (err) {
            showToast("Kaydederken bir hata oluştu.", "error");
        }
    };

    const getDisplayValue = (studentId, type, originalValue) => {
        if (gradeInputs[`${studentId}-${type}`] !== undefined) return gradeInputs[`${studentId}-${type}`];
        if (originalValue === -1) return 'G';
        return originalValue;
    };

    // --- ADMIN: ANA LİSTE EXCEL ---
    const handleExportMainList = async () => {
        try {
            const data = await getStudents(1, 10000, filterDept);
            const list = data.students;
            if (list.length === 0) { showToast("İndirilecek veri yok.", "warning"); return; }
            const exportData = list.map(st => ({
                "Okul Numarası": st.student_id, "Ad": st.first_name, "Soyad": st.last_name,
                "Bölüm": departments.find(d => d.id === st.department_id)?.department_name || "-", "E-Posta": st.email
            }));
            const ws = XLSX.utils.json_to_sheet(exportData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "Ogrenciler");
            XLSX.writeFile(wb, "Ogrenci_Listesi.xlsx");
            showToast("Excel indirildi.", "success");
        } catch (e) { showToast("Excel oluşturulamadı.", "error"); }
    };

    // --- ADMIN İŞLEMLERİ (CRUD) ---
    const handleOpenEdit = (student) => {
        setEditData({
            id: student.id, first_name: student.first_name, last_name: student.last_name,
            student_id: student.student_id, department_id: student.department_id,
            email: student.email, username: "", password: ""
        });
        setOpenEdit(true);
    };

    const handleUpdate = async () => {
        if (editData.password && !window.confirm("Şifreyi değiştirmek istediğinize emin misiniz?")) return;
        try {
            const updatedData = { ...editData, username: editData.email.split('@')[0] };
            await updateStudent(editData.id, updatedData);
            setOpenEdit(false); verileriYukle(); showToast("Güncellendi.", "success");
        } catch (err) { showToast("Güncelleme başarısız.", "error"); }
    };

    const handleSave = async () => {
        try {
            const autoUsername = formData.email.split('@')[0];
            const payload = { ...formData, username: autoUsername };
            await addStudent(payload);
            setOpen(false);
            setFormData({ password: '', email: '', student_id: '', first_name: '', last_name: '', department_id: '' });
            verileriYukle(); showToast("Öğrenci eklendi.", "success");
        } catch (err) { showToast("Ekleme başarısız.", "error"); }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bu öğrenciyi silmek istediğinize emin misiniz?")) {
            try { await deleteStudent(id); verileriYukle(); showToast("Silindi.", "success"); }
            catch (err) { showToast(`Silinemedi: ${err.response?.data?.error || "Hata"}`, "error"); }
        }
    };

    const handleOpenCourseModal = async (student) => {
        setSelectedStudent(student);
        setOpenCourseModal(true);

        try {
            const [sCourses, aCourses] = await Promise.all([
                getStudentCoursesAdmin(student.id),
                getCourses()
            ]);

            const safeAllCourses = aCourses.courses || aCourses || [];
            const safeStudentCourses = sCourses.courses || sCourses || [];

            // Eğer hala dizi değilse boş dizi yap (Patlamayı önler)
            setAllCourses(Array.isArray(safeAllCourses) ? safeAllCourses : []);
            setStudentCoursesList(Array.isArray(safeStudentCourses) ? safeStudentCourses : []);

        } catch (err) {
            console.error(err);
            showToast("Bilgiler alınamadı.", "error");
        }
    };

    const handleAdminAddCourse = async () => {
        if (!courseToAdd) return;
        try {
            await adminRegisterStudent(selectedStudent.id, courseToAdd);
            const updated = await getStudentCoursesAdmin(selectedStudent.id);
            setStudentCoursesList(updated); setCourseToAdd(""); showToast("Eklendi.", "success");
        }
        catch (err) { showToast("Hata.", "error"); }
    };

    const handleAdminDropCourse = async (cid) => {
        if (!window.confirm("Sileyim mi?")) return;
        try {
            await adminDropCourse(selectedStudent.id, cid);
            const updated = await getStudentCoursesAdmin(selectedStudent.id);
            setStudentCoursesList(updated); showToast("Silindi.", "info");
        }
        catch (err) { showToast("Hata.", "error"); }
    };

    const handleChangePage = (event, newPage) => setPage(newPage);
    const handleChangeRowsPerPage = (event) => { setRowsPerPage(parseInt(event.target.value, 10)); setPage(0); };

    if (loading && !isAdmin && !isProfessor) return <Container sx={{ mt: 4 }}><CircularProgress /></Container>;

    // -------------------------
    // --- HOCA GÖRÜNÜMÜ JSX ---
    // -------------------------
    if (isProfessor) {
        return (
            <Container sx={{ mt: 4 }} maxWidth="xl">
                <Typography variant="h4" gutterBottom color="primary">Ders & Not Yönetimi</Typography>
                <Paper sx={{ p: 3, mb: 3, border: `1px solid ${theme.palette.divider}` }}>
                    <Grid container spacing={3} alignItems="center">
                        <Grid item xs={12} md={8}>
                            <FormControl fullWidth size="small">
                                <InputLabel id="ders-sec-label">Aktif Ders</InputLabel>
                                <Select labelId="ders-sec-label" value={selectedCourseId} label="Aktif Ders" onChange={handleCourseChange}>
                                    {myCourses.map(c => (<MenuItem key={c.id} value={c.id}>{c.course_code} - {c.course_name}</MenuItem>))}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Button
                                fullWidth
                                variant="contained"
                                color="success"
                                startIcon={<TableViewIcon />}
                                endIcon={<KeyboardArrowDownIcon />}
                                onClick={handleExcelMenuOpen}
                                disabled={!selectedCourseId}
                            >
                                Excel İşlemleri
                            </Button>
                            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleExcelMenuClose}>
                                <MenuItem onClick={handleExportAttendance}>📝 Yoklama Listesi (İmza)</MenuItem>
                                <Divider />
                                <MenuItem onClick={handleExportGrades}>📊 Not Listesi (Detaylı)</MenuItem>
                            </Menu>
                        </Grid>
                    </Grid>
                </Paper>

                <Paper sx={{ border: `1px solid ${theme.palette.divider}`, overflow: 'hidden' }}>
                    {selectedCourseId ? (
                        courseStudents.length > 0 ? (
                            <TableContainer sx={{ maxHeight: '70vh' }}>
                                <Table stickyHeader>
                                    <TableHead sx={{ bgcolor: 'primary.main' }}>
                                        <TableRow>
                                            <TableCell sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', width: '10%' }}><strong>No</strong></TableCell>
                                            <TableCell sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', width: '25%' }}><strong>Ad Soyad</strong></TableCell>
                                            {['Vize 1', 'Vize 2', 'Final', 'Büt'].map(h => (
                                                <TableCell key={h} align="center" sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}><strong>{h}</strong></TableCell>
                                            ))}
                                            <TableCell align="center" sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', width: '8%' }}><strong>Kaydet</strong></TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {courseStudents.map((st) => {
                                            const isFocused = focusedStudentId === st.student_id;
                                            return (
                                                <TableRow
                                                    key={st.student_id}
                                                    hover
                                                    
                                                    sx={{
                                                        backgroundColor: isFocused ? 'rgba(25, 118, 210, 0.08)' : 'inherit',
                                                        boxShadow: isFocused ? `inset 4px 0 0 ${theme.palette.primary.main}` : 'none',
                                                        transition: 'background-color 0.2s, box-shadow 0.2s'
                                                    }}
                                                    onClick={() => setFocusedStudentId(st.student_id)}
                                                >
                                                    <TableCell><Chip label={st.school_no} size="small" variant="outlined" /></TableCell>
                                                    <TableCell sx={{ fontWeight: 600 }}>{st.name}</TableCell>

                                                    {/* NOT INPUT ALANLARI */}
                                                    {['Vize 1', 'Vize 2', 'Final', 'Büt'].map(type => (
                                                        <TableCell key={type} align="center" sx={{ p: 1 }}>
                                                            <TextField
                                                                variant="filled"
                                                                size="small"
                                                                hiddenLabel
                                                                value={getDisplayValue(st.student_id, type, st.grades[type])}
                                                                onChange={(e) => handleGradeChange(st.student_id, type, e.target.value)}
                                                                
                                                                onFocus={() => setFocusedStudentId(st.student_id)}
                                                                InputProps={{ disableUnderline: true }}
                                                                sx={{
                                                                    input: { textAlign: 'center', fontWeight: 'bold' },
                                                                    backgroundColor: isFocused ? '#fff' : 'rgba(0, 0, 0, 0.04)', // Odaklanınca input beyaz olsun
                                                                    borderRadius: 1,
                                                                    width: '100px',
                                                                    border: isFocused ? `1px solid ${theme.palette.divider}` : 'none'
                                                                }}
                                                            />
                                                        </TableCell>
                                                    ))}

                                                    {/* TEK KAYDET BUTONU */}
                                                    <TableCell align="center">
                                                        <Tooltip title="Değişiklikleri Kaydet">
                                                            <IconButton
                                                                onClick={(e) => { e.stopPropagation(); handleSaveRow(st); }}
                                                                sx={{
                                                                    color: 'text.secondary',
                                                                    '&:hover': { color: 'primary.main', bgcolor: 'transparent' }
                                                                }}
                                                            >
                                                                <SaveIcon />
                                                            </IconButton>
                                                        </Tooltip>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        ) : (<Alert severity="info" variant="outlined" sx={{ m: 2 }}>Bu derse kayıtlı öğrenci bulunmamaktadır.</Alert>)
                    ) : (<Typography sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>İşlem yapmak için yukarıdan bir ders seçiniz.</Typography>)}
                </Paper>
            </Container>
        );
    }

    // --- ADMIN GÖRÜNÜMÜ AYNI (Admin kısaltıldı yer kaplamasın diye, yukarıdaki gibi kalacak) ---
    const filteredStudents = students.filter((st) =>
        st.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        st.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        st.student_id.includes(searchTerm)
    );

    return (
        <Container sx={{ mt: 4 }} maxWidth="xl">
            <Grid container alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
                <Typography variant="h4" color="primary">Öğrenci Yönetimi</Typography>
                <Box>
                    <Button variant="contained" color="secondary" startIcon={<AddIcon />} onClick={() => setOpen(true)}>Yeni Öğrenci</Button>
                </Box>
            </Grid>

            <Paper sx={{ p: 2, mb: 3, border: `1px solid ${theme.palette.divider}` }}>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth size="small" sx={{ minWidth: 200 }}>
                            <InputLabel id="dept-filter-label">Bölüm Filtrele</InputLabel>
                            <Select labelId="dept-filter-label" value={filterDept} label="Bölüm Filtrele" onChange={(e) => { setFilterDept(e.target.value); setPage(0); }} >
                                <MenuItem value=""><em>-- Tümü --</em></MenuItem>
                                {departments.map(d => (<MenuItem key={d.id} value={d.id}>{d.department_name}</MenuItem>))}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} md={5}>
                        <TextField fullWidth size="small" variant="outlined" placeholder="İsim veya No ile ara..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} InputProps={{ startAdornment: (<InputAdornment position="start"><SearchIcon color="action" /></InputAdornment>) }} />
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <Button fullWidth variant="outlined" color="success" startIcon={<TableViewIcon />} onClick={handleExportMainList}>Listeyi İndir (Excel)</Button>
                    </Grid>
                </Grid>
            </Paper>

            <Paper sx={{ boxShadow: 2, border: `1px solid ${theme.palette.divider}` }}>
                <TableContainer>
                    <Table>
                        <TableHead sx={{ bgcolor: 'primary.main' }}>
                            <TableRow>
                                <TableCell sx={{ color: 'primary.contrastText' }}><strong>Okul No</strong></TableCell>
                                <TableCell sx={{ color: 'primary.contrastText' }}><strong>Ad Soyad</strong></TableCell>
                                <TableCell sx={{ color: 'primary.contrastText' }}><strong>Bölüm</strong></TableCell>
                                <TableCell sx={{ color: 'primary.contrastText' }}><strong>E-Posta</strong></TableCell>
                                <TableCell sx={{ color: 'primary.contrastText' }} align="right"><strong>İşlemler</strong></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredStudents.map((st) => (
                                <TableRow key={st.id} hover>
                                    <TableCell><Chip label={st.student_id} size="small" variant="outlined" color="default" /></TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}><Grid container alignItems="center"><PersonIcon color="action" sx={{ mr: 1 }} />{st.first_name} {st.last_name}</Grid></TableCell>
                                    <TableCell>{departments.find(d => d.id === st.department_id)?.department_name || "-"}</TableCell>
                                    <TableCell sx={{ color: 'text.secondary', fontSize: '0.9rem' }}>{st.email}</TableCell>
                                    <TableCell align="right">
                                        <IconButton color="primary" onClick={() => handleOpenEdit(st)}><EditIcon /></IconButton>
                                        <IconButton color="secondary" onClick={() => handleOpenCourseModal(st)}><LibraryBooksIcon /></IconButton>
                                        <IconButton color="error" onClick={() => handleDelete(st.id)}><DeleteIcon /></IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
                <TablePagination rowsPerPageOptions={[10, 20, 50]} component="div" count={totalStudents} rowsPerPage={rowsPerPage} page={page} onPageChange={handleChangePage} onRowsPerPageChange={handleChangeRowsPerPage} labelRowsPerPage="Sayfa başına:" />
            </Paper>

            {/* MODALLAR (Ekle, Düzenle, Ders Yönetimi) - Önceki kodun aynısı */}
            <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
                <DialogTitle>Yeni Öğrenci Kaydı</DialogTitle>
                <DialogContent>
                    <Box display="flex" flexDirection="column" gap={2} mt={1}>
                        <Box display="flex" gap={2}>
                            <TextField label="Ad" fullWidth variant="filled" value={formData.first_name} onChange={(e) => setFormData({ ...formData, first_name: e.target.value })} />
                            <TextField label="Soyad" fullWidth variant="filled" value={formData.last_name} onChange={(e) => setFormData({ ...formData, last_name: e.target.value })} />
                        </Box>
                        <TextField label="Okul Numarası" fullWidth variant="filled" value={formData.student_id} onChange={(e) => setFormData({ ...formData, student_id: e.target.value })} />
                        <TextField label="E-Posta" fullWidth variant="filled" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                        <TextField label="Şifre" type="password" fullWidth variant="filled" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
                        <FormControl fullWidth variant="filled">
                            <InputLabel>Bölüm</InputLabel>
                            <Select value={formData.department_id} label="Bölüm" onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}>{departments.map(d => <MenuItem key={d.id} value={d.id}>{d.department_name}</MenuItem>)}</Select>
                        </FormControl>
                    </Box>
                </DialogContent>
                <DialogActions><Button onClick={() => setOpen(false)} color="error">İptal</Button><Button onClick={handleSave} variant="contained" color="secondary">Kaydet</Button></DialogActions>
            </Dialog>

            <Dialog open={openEdit} onClose={() => setOpenEdit(false)} fullWidth maxWidth="sm">
                <DialogTitle>Öğrenci Bilgilerini Düzenle</DialogTitle>
                <DialogContent>
                    <Alert severity="info" sx={{ mb: 2 }}>Şifre alanını boş bırakırsanız şifre değişmez.</Alert>
                    <Box display="flex" flexDirection="column" gap={2} mt={1}>
                        <Box display="flex" gap={2}>
                            <TextField label="Ad" fullWidth variant="filled" value={editData.first_name} onChange={(e) => setEditData({ ...editData, first_name: e.target.value })} />
                            <TextField label="Soyad" fullWidth variant="filled" value={editData.last_name} onChange={(e) => setEditData({ ...editData, last_name: e.target.value })} />
                        </Box>
                        <TextField label="Okul Numarası" fullWidth variant="filled" value={editData.student_id} onChange={(e) => setEditData({ ...editData, student_id: e.target.value })} />
                        <TextField label="E-Posta" fullWidth variant="filled" value={editData.email} onChange={(e) => setEditData({ ...editData, email: e.target.value })} />
                        <TextField label="Yeni Şifre" placeholder="Değişmeyecekse boş bırakın" type="password" fullWidth variant="filled" value={editData.password} onChange={(e) => setEditData({ ...editData, password: e.target.value })} />
                        <FormControl fullWidth variant="filled">
                            <InputLabel>Bölüm</InputLabel>
                            <Select value={editData.department_id} label="Bölüm" onChange={(e) => setEditData({ ...editData, department_id: e.target.value })}>{departments.map(d => <MenuItem key={d.id} value={d.id}>{d.department_name}</MenuItem>)}</Select>
                        </FormControl>
                    </Box>
                </DialogContent>
                <DialogActions><Button onClick={() => setOpenEdit(false)} color="error">İptal</Button><Button onClick={handleUpdate} variant="contained" color="warning">Güncelle</Button></DialogActions>
            </Dialog>

            <Dialog open={openCourseModal} onClose={() => setOpenCourseModal(false)} fullWidth maxWidth="sm">
                <DialogTitle>Ders Yönetimi: {selectedStudent?.first_name} {selectedStudent?.last_name}</DialogTitle>
                <DialogContent dividers>
                    <Box display="flex" gap={1} mb={3}>
                        <FormControl fullWidth size="small">
                            <InputLabel id="add-course-label">Ders Seçip Ekle</InputLabel>
                            <Select labelId="add-course-label" value={courseToAdd} label="Ders Seçip Ekle" onChange={(e) => setCourseToAdd(e.target.value)}>
                                {(Array.isArray(allCourses) ? allCourses : [])
                                    .filter(c => c.department_id === selectedStudent?.department_id)
                                    .map(c => (
                                        <MenuItem key={c.id} value={c.id}>{c.course_code} - {c.course_name}</MenuItem>
                                    ))}
                            </Select>
                        </FormControl>
                        <Button variant="contained" onClick={handleAdminAddCourse} disabled={!courseToAdd} color="secondary">Ekle</Button>
                    </Box>
                    <Divider textAlign="left">KAYITLI DERSLER</Divider>
                    <List>
                        {studentCourses.length === 0 ? <Typography sx={{ p: 2, fontStyle: 'italic' }}>Ders yok.</Typography> : studentCourses.map(sc => (
                            <ListItem key={sc.registration_id} secondaryAction={<IconButton edge="end" color="error" onClick={() => handleAdminDropCourse(sc.course_id)}><DeleteIcon /></IconButton>}>
                                <ListItemText primary={`${sc.course_code} - ${sc.course_name}`} secondary={`Kredi: ${sc.credits}`} />
                            </ListItem>
                        ))}
                    </List>
                </DialogContent>
                <DialogActions><Button onClick={() => setOpenCourseModal(false)}>Kapat</Button></DialogActions>
            </Dialog>
        </Container>
    );
}

export default Ogrenciler;