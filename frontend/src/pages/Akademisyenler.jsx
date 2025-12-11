import React, { useEffect, useState } from 'react';
import { 
  Container, Typography, Paper, Table, TableBody, TableCell, 
  TableContainer, TableHead, TableRow, IconButton, Dialog, 
  DialogTitle, DialogContent, DialogActions, TextField, Button, Grid, 
  CircularProgress, Alert, FormControl, InputLabel, Select, MenuItem, Box, TablePagination,
  useTheme
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { 
    getAdminProfessors, updateProfessor, addProfessor, deleteProfessor, 
    getDepartments, getUserRole 
} from '../services/api';
import { useToast } from '../context/ToastContext';

function Akademisyenler() {
  const theme = useTheme();
  const { showToast } = useToast();
  
  const [profs, setProfs] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalProfs, setTotalProfs] = useState(0);

  const [openEdit, setOpenEdit] = useState(false);
  const [openAdd, setOpenAdd] = useState(false);
  
  const [selectedProf, setSelectedProf] = useState({});
  const [newProf, setNewProf] = useState({
      title: '', first_name: '', last_name: '', email: '', password: '', department_id: '', phone_number: '', office_number: ''
  });
  
  const roleId = getUserRole();
  const isAdmin = roleId === 1;

  const loadData = async () => {
    try {
      setLoading(true);
      const [profData, deptData] = await Promise.all([
          getAdminProfessors(page + 1, rowsPerPage), 
          getDepartments()
      ]);
      
      setProfs(profData.professors);
      setTotalProfs(profData.total);
      setDepartments(deptData);
      setLoading(false);
    } catch (err) { 
      showToast("Veriler yüklenemedi.", "error");
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [page, rowsPerPage]);

  const handleSave = async () => {
    try {
        await addProfessor(newProf);
        setOpenAdd(false);
        setNewProf({ title: '', first_name: '', last_name: '', email: '', password: '', department_id: '', phone_number: '', office_number: '' });
        loadData();
        showToast("Akademisyen eklendi.", "success");
    } catch(err) { showToast("Ekleme başarısız: " + err.response?.data?.error, "error"); }
  };

  const handleEdit = (prof) => {
    setSelectedProf({ ...prof, password: '' }); 
    setOpenEdit(true);
  };

  const handleUpdate = async () => {
    try {
      await updateProfessor(selectedProf.id, selectedProf);
      setOpenEdit(false);
      loadData();
      showToast("Bilgiler güncellendi.", "success");
    } catch (err) { showToast("Hata oluştu.", "error"); }
  };

  const handleDelete = async (id) => {
    if(window.confirm("Bu akademisyeni silmek istediğinize emin misiniz?")) {
        try {
            await deleteProfessor(id);
            loadData();
            showToast("Silindi.", "success");
        } catch(err) { showToast("Silinemedi.", "error"); }
    }
  };

  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => { setRowsPerPage(parseInt(event.target.value, 10)); setPage(0); };

  if (loading) return <Container sx={{ mt: 4, textAlign: 'center' }}><CircularProgress /></Container>;

  return (
    <Container sx={{ mt: 4, pb: 5 }} maxWidth="xl">
      
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Typography variant="h4" color="primary">Akademisyen Yönetimi</Typography>
        {isAdmin && (
            <Button variant="contained" color="secondary" startIcon={<AddIcon />} onClick={() => setOpenAdd(true)}>
                Yeni Akademisyen
            </Button>
        )}
      </Box>

      <Paper sx={{ boxShadow: 3 }}>
        <TableContainer >
            <Table>
            <TableHead sx={{ bgcolor: 'primary.main' }}>
                <TableRow >
                <TableCell sx={{ color: 'primary.contrastText' }}><strong>Unvan</strong></TableCell>
                <TableCell sx={{ color: 'primary.contrastText' }}><strong>Ad Soyad</strong></TableCell>
                <TableCell sx={{ color: 'primary.contrastText' }}><strong>Bölüm</strong></TableCell>
                <TableCell sx={{ color: 'primary.contrastText' }}><strong>E-Posta</strong></TableCell>
                <TableCell sx={{ color: 'primary.contrastText' }}><strong>Telefon / Oda</strong></TableCell>
                {isAdmin && <TableCell sx={{ color: 'primary.contrastText' }} align="right"><strong>İşlem</strong></TableCell>}
                </TableRow>
            </TableHead>
            <TableBody>
                {profs.map((p) => (
                <TableRow key={p.id} hover>
                    <TableCell>{p.title}</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>{p.first_name} {p.last_name}</TableCell>
                    <TableCell>{p.department_name}</TableCell>
                    <TableCell>{p.email}</TableCell>
                    <TableCell>{p.phone_number || "-"} / {p.office_number || "-"}</TableCell>
                    {isAdmin && (
                        <TableCell align="right">
                            <IconButton color="primary" onClick={() => handleEdit(p)}><EditIcon /></IconButton>
                            <IconButton color="error" onClick={() => handleDelete(p.id)}><DeleteIcon /></IconButton>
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
            count={totalProfs}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            labelRowsPerPage="Sayfa başına:"
        />
      </Paper>

      {/* --- EKLEME MODALI (YENİ DERS STİLİ - FILLED VARIANT) --- */}
      <Dialog open={openAdd} onClose={() => setOpenAdd(false)} fullWidth maxWidth="sm">
        <DialogTitle>Yeni Akademisyen Ekle</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            
            <TextField 
                label="Unvan (Dr, Prof vb)" fullWidth variant="filled" 
                value={newProf.title} onChange={(e) => setNewProf({...newProf, title: e.target.value})} 
            />
            
            <Box display="flex" gap={2}>
                <TextField label="Ad" fullWidth variant="filled" value={newProf.first_name} onChange={(e) => setNewProf({...newProf, first_name: e.target.value})} />
                <TextField label="Soyad" fullWidth variant="filled" value={newProf.last_name} onChange={(e) => setNewProf({...newProf, last_name: e.target.value})} />
            </Box>

            <FormControl fullWidth variant="filled">
                <InputLabel>Bölüm</InputLabel>
                <Select value={newProf.department_id} label="Bölüm" onChange={(e) => setNewProf({...newProf, department_id: e.target.value})}>
                    {departments.map(d=><MenuItem key={d.id} value={d.id}>{d.department_name}</MenuItem>)}
                </Select>
            </FormControl>

            <TextField label="E-Posta" fullWidth variant="filled" value={newProf.email} onChange={(e) => setNewProf({...newProf, email: e.target.value})} />
            <TextField label="Şifre" type="password" fullWidth variant="filled" value={newProf.password} onChange={(e) => setNewProf({...newProf, password: e.target.value})} />
            
            <Box display="flex" gap={2}>
                <TextField label="Telefon" fullWidth variant="filled" value={newProf.phone_number} onChange={(e) => setNewProf({...newProf, phone_number: e.target.value})} />
                <TextField label="Oda No" fullWidth variant="filled" value={newProf.office_number} onChange={(e) => setNewProf({...newProf, office_number: e.target.value})} />
            </Box>

          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAdd(false)} color="error">İptal</Button>
          <Button onClick={handleSave} variant="contained" color="secondary">Kaydet</Button>
        </DialogActions>
      </Dialog>

      {/* --- DÜZENLEME MODALI (YENİ DERS STİLİ - FILLED VARIANT) --- */}
      <Dialog open={openEdit} onClose={() => setOpenEdit(false)} fullWidth maxWidth="sm">
        <DialogTitle>Hoca Bilgilerini Düzenle</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            <Alert severity="info">Şifre boş bırakılırsa değişmez.</Alert>

            <TextField label="Unvan" fullWidth variant="filled" value={selectedProf.title || ''} onChange={(e) => setSelectedProf({...selectedProf, title: e.target.value})} />
            
            <Box display="flex" gap={2}>
                <TextField label="Ad" fullWidth variant="filled" value={selectedProf.first_name || ''} onChange={(e) => setSelectedProf({...selectedProf, first_name: e.target.value})} />
                <TextField label="Soyad" fullWidth variant="filled" value={selectedProf.last_name || ''} onChange={(e) => setSelectedProf({...selectedProf, last_name: e.target.value})} />
            </Box>

            <FormControl fullWidth variant="filled">
                <InputLabel>Bölüm</InputLabel>
                <Select value={selectedProf.department_id || ''} label="Bölüm" onChange={(e) => setSelectedProf({...selectedProf, department_id: e.target.value})}>
                    {departments.map(d=><MenuItem key={d.id} value={d.id}>{d.department_name}</MenuItem>)}
                </Select>
            </FormControl>

            <TextField label="E-Posta" fullWidth variant="filled" value={selectedProf.email || ''} onChange={(e) => setSelectedProf({...selectedProf, email: e.target.value})} />
            <TextField label="Yeni Şifre" placeholder="Değişmeyecekse boş bırakın" type="password" fullWidth variant="filled" value={selectedProf.password || ''} onChange={(e) => setSelectedProf({...selectedProf, password: e.target.value})} />
            
            <Box display="flex" gap={2}>
                <TextField label="Telefon" fullWidth variant="filled" value={selectedProf.phone_number || ''} onChange={(e) => setSelectedProf({...selectedProf, phone_number: e.target.value})} />
                <TextField label="Oda No" fullWidth variant="filled" value={selectedProf.office_number || ''} onChange={(e) => setSelectedProf({...selectedProf, office_number: e.target.value})} />
            </Box>

          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEdit(false)} color="error">İptal</Button>
          <Button onClick={handleUpdate} variant="contained" color="secondary">Güncelle</Button>
        </DialogActions>
      </Dialog>

    </Container>
  );
}

export default Akademisyenler;