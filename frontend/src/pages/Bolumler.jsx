import React, { useEffect, useState } from 'react';
import { 
  Container, Typography, Paper, Grid, Button, TextField, Dialog, 
  DialogTitle, DialogContent, DialogActions, Box, Avatar, Chip, 
  Select, MenuItem, FormControl, InputLabel, Autocomplete, Alert, InputAdornment
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import TableViewIcon from '@mui/icons-material/TableView'; 
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import DeleteIcon from '@mui/icons-material/Delete';
import PersonIcon from '@mui/icons-material/Person';
import SearchIcon from '@mui/icons-material/Search';

import { getDepartments, getAdminProfessors, createDepartment, updateProfessor, deleteDepartment, getUserRole } from '../services/api';
import { useToast } from '../context/ToastContext'; 

import * as XLSX from 'xlsx';

function Bolumler() {
  const { showToast } = useToast();
  
  const [departments, setDepartments] = useState([]);
  const [allProfessors, setAllProfessors] = useState([]); 
  const [selectedDept, setSelectedDept] = useState(null); 
  
  const [searchProf, setSearchProf] = useState("");

  const [openAddDept, setOpenAddDept] = useState(false);
  const [newDeptName, setNewDeptName] = useState("");
  
  const [openAssign, setOpenAssign] = useState(false); 
  const [profToAssign, setProfToAssign] = useState(""); 

  const roleId = getUserRole();
  const isAdmin = roleId === 1;
  const themeColor = '#0d47a1'; 

  const loadData = async () => {
    try {
      const [deptData, profData] = await Promise.all([
          getDepartments(), 
          getAdminProfessors(1, 10000) 
      ]);
      
      setDepartments(deptData);
      setAllProfessors(profData.professors || []); 
      
      if (selectedDept) {
        const stillExists = deptData.find(d => d.id === selectedDept.id);
        setSelectedDept(stillExists || (deptData.length > 0 ? deptData[0] : null));
      } else if (deptData.length > 0) {
        setSelectedDept(deptData[0]); 
      } else {
        setSelectedDept(null);
      }
    } catch (err) { showToast("Veriler yüklenemedi.", "error"); }
  };

  useEffect(() => { loadData(); }, []);

  const handleCreateDept = async () => {
    if(!newDeptName) return;
    try {
      await createDepartment(newDeptName);
      setNewDeptName("");
      setOpenAddDept(false);
      loadData();
      showToast("Bölüm oluşturuldu.", "success");
    } catch(err) { showToast("Hata oluştu.", "error"); }
  };

  const handleDeleteDept = async (dept) => {
      const deptProfs = allProfessors.filter(p => p.department_name === dept.department_name);
      const hasProfs = deptProfs.length > 0;
      let confirmMsg = `"${dept.department_name}" bölümünü silmek istediğinize emin misiniz?`;
      
      if (hasProfs) {
          confirmMsg = `DİKKAT: Bu bölümde ${deptProfs.length} akademisyen kayıtlı!\n\nBölümü silerseniz bu hocaların bölüm kaydı boşa düşebilir.\n\nYine de silmek istiyor musunuz?`;
      }

      if (window.confirm(confirmMsg)) {
          try {
              await deleteDepartment(dept.id);
              showToast("Bölüm başarıyla silindi.", "info");
              setSelectedDept(null);
              loadData();
          } catch (err) {
              const errMsg = err.response?.data?.error || "Silinemedi.";
              showToast(errMsg, "error");
          }
      }
  };

  const handleAssignProf = async () => {
    if(!profToAssign || !selectedDept) return;
    try {
      await updateProfessor(profToAssign, { department_id: selectedDept.id });
      setOpenAssign(false);
      setProfToAssign("");
      loadData(); 
      showToast("Hoca başarıyla atandı.", "success");
    } catch(err) { showToast("Atama başarısız.", "error"); }
  };

  const exportToExcel = () => {
    if (!selectedDept) return;
    const deptProfs = allProfessors.filter(p => p.department_name === selectedDept.department_name);
    if (deptProfs.length === 0) { showToast("Bu bölümde dışa aktarılacak hoca yok.", "warning"); return; }

    const dataToExport = deptProfs.map(p => ({
        Unvan: p.title, Ad: p.first_name, Soyad: p.last_name,
        Telefon: p.phone_number, Oda: p.office_number, Email: p.email
    }));

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Akademik Kadro");
    XLSX.writeFile(wb, `${selectedDept.department_name}_Kadro.xlsx`);
    showToast("Excel dosyası indirildi.", "success");
  };

  const currentDeptProfs = selectedDept && Array.isArray(allProfessors)
    ? allProfessors.filter(p => 
        p.department_name === selectedDept.department_name && 
        (p.first_name.toLowerCase().includes(searchProf.toLowerCase()) || p.last_name.toLowerCase().includes(searchProf.toLowerCase()))
      )
    : [];

  if (!isAdmin) return <Container sx={{mt:4}}><Typography>Bu sayfaya yetkiniz yok.</Typography></Container>;

  return (
    <Container sx={{ mt: 4, pb: 8 }} maxWidth="lg">
      
      {/* ÜST BAR */}
      <Box mb={3} display="flex" justifyContent="space-between" alignItems="center">
          <Box>
              <Typography variant="h4" fontWeight="800" color="#333">Bölüm Yönetimi</Typography>
              <Typography variant="body2" color="text.secondary">Akademik birimleri ve kadroları yönetin.</Typography>
          </Box>
          <Button 
            variant="contained" 
            startIcon={<AddIcon />} 
            onClick={() => setOpenAddDept(true)}
            color="secondary"
            sx={{ borderRadius: 2, px: 3, py: 1, fontWeight: 'bold' }}
          >
            Yeni Bölüm
          </Button>
      </Box>

      {/* ARAMA ALANI */}
      <Box 
          sx={{ 
              display: 'flex', 
              justifyContent: 'center', 
              width: '100%', 
              mb: 4 
          }}
      >
          <Paper 
              elevation={3}
              sx={{ 
                  p: 1.5, 
                  px: 2, 
                  borderRadius: 5, 
                  display: 'flex', 
                  alignItems: 'center',
                  justifyContent: 'center',
                  
                  width: selectedDept 
                      ? Math.min(Math.max(220, selectedDept.department_name.length * 11 + 60), 800) 
                      : 220, 
                  
                  transition: 'width 0.2s ease-out',
                  cursor: 'pointer', 
                  border: `1px solid ${themeColor}20`,
                  
                  
                  '&:hover': { cursor: 'pointer' }
              }}
          >
              <Box sx={{ color: themeColor, display: 'flex', mr: 1, flexShrink: 0 }}>
                  <SearchIcon fontSize="medium" />
              </Box>
              
              <Autocomplete
                  openOnFocus 
                  options={departments}
                  getOptionLabel={(option) => option.department_name}
                  value={selectedDept}
                  onChange={(event, newValue) => setSelectedDept(newValue)}
                  
                  forcePopupIcon={false} 
                  
                  fullWidth
                  renderInput={(params) => (
                      <TextField 
                          {...params} 
                          variant="standard" 
                          
                          // Klavye kapalı
                          onKeyDown={(e) => e.preventDefault()}
                          
                          InputProps={{ 
                              ...params.InputProps, 
                              disableUnderline: true,
                              readOnly: true, 
                            
                              sx: { paddingRight: '0px !important' },
                              style: { 
                                  cursor: 'pointer', 
                                  fontSize: '1rem', 
                                  fontWeight: 600, 
                                  color: '#333',
                                  padding: 0,
                                  textAlign: 'center'
                              }
                          }}
                          
                          sx={{ 
                              // Input CSS Overrides
                              '& .MuiInputBase-input': { 
                                  textAlign: 'center', 
                                  caretColor: 'transparent', 
                                  textOverflow: 'ellipsis',
                                  padding: '0 !important',
                                  cursor: 'pointer' 
                              },
                              '& input::placeholder': {
                                  textAlign: 'center',
                                  opacity: 0.7,
                                  fontStyle: 'italic',
                                  cursor: 'pointer'
                              },
                              width: '100%'
                          }}
                          
                          placeholder="Bölüm Seçiniz" 
                      />
                  )}
              />
          </Paper>
      </Box>

      {/* DETAY ALANI */}
      {selectedDept ? (
          <Paper elevation={3} sx={{ borderRadius: 3, overflow: 'hidden', minHeight: '60vh' }}>
            
            {/* KAPAK (HEADER) */}
            <Box 
                sx={{ 
                    p: 4, 
                    bgcolor: '#f8f9fa', 
                    borderBottom: '1px solid #eee', 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 2
                }}
            >
                {/* SOL: İSİM VE SAYI */}
                <Box>
                    <Typography variant="h4" fontWeight="800" color="#333" sx={{ mb: 0.5 }}>
                        {selectedDept.department_name}
                    </Typography>
                    <Chip 
                        label={`${currentDeptProfs.length} Akademisyen Kayıtlı`} 
                        size="small" 
                        sx={{ bgcolor: `${themeColor}15`, color: themeColor, fontWeight: 'bold' }} 
                    />
                </Box>
                
                {/* SAĞ: İŞLEM BUTONLARI */}
                <Box display="flex" gap={1.5}>
                    <Button 
                        variant="outlined" color="error" 
                        startIcon={<DeleteIcon />} 
                        onClick={() => handleDeleteDept(selectedDept)}
                        sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 'bold' }}
                    >
                        Bölümü Sil
                    </Button>
                    <Button 
                        variant="outlined" color="success" 
                        startIcon={<TableViewIcon />} 
                        onClick={exportToExcel}
                        sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 'bold' }}
                    >
                        Excel İndir
                    </Button>
                </Box>
            </Box>

            {/* İÇERİK: HOCA LİSTESİ */}
            <Box sx={{ p: 4 }}>
                
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                    <Typography variant="h6" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#444' }}>
                        <PersonIcon color="action" /> Akademik Kadro Listesi
                    </Typography>
                    
                    <Box display="flex" gap={2}>
                        <TextField 
                            size="small" 
                            placeholder="Listede Ara..." 
                            value={searchProf} 
                            onChange={(e) => setSearchProf(e.target.value)}
                            sx={{ width: 200 }}
                        />
                        <Button 
                            variant="contained" 
                            startIcon={<PersonAddIcon />} 
                            onClick={() => setOpenAssign(true)}
                            size="small"
                            color="secondary"
                            sx={{ borderRadius: 2, px: 2 }}
                        >
                            Ata
                        </Button>
                    </Box>
                </Box>

                {currentDeptProfs.length === 0 ? (
                    <Alert severity="info" variant="outlined" sx={{ borderRadius: 2, mt: 2 }}>
                        Bu bölümde henüz kayıtlı akademisyen bulunmamaktadır.
                    </Alert>
                ) : (
                    // --- 4'LÜ DÜZEN (lg={3}) VE EŞİT BOŞLUK ---
                    <Grid container spacing={3}> 
                        {currentDeptProfs.map(p => (
                            <Grid item xs={12} sm={6} md={4} lg={3} key={p.id}>
                                <Paper 
                                    elevation={0} 
                                    sx={{ 
                                        p: 3, 
                                        border: '1px solid #e0e0e0', 
                                        borderRadius: 2,
                                        textAlign: 'center',
                                        height: '100%', 
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'center',
                                        transition: 'all 0.2s',
                                        '&:hover': { borderColor: themeColor, boxShadow: '0 4px 12px rgba(0,0,0,0.08)', bgcolor: '#fbfdff', transform: 'translateY(-2px)' }
                                    }}
                                >
                                    <Box overflow="hidden">
                                        <Typography variant="subtitle1" fontWeight="bold" noWrap color="#222">
                                            {p.title} {p.first_name} {p.last_name}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" display="block" noWrap sx={{ mb: 1.5, mt: 0.5 }}>
                                            {p.email}
                                        </Typography>
                                        
                                        <Box display="flex" gap={1} justifyContent="center" flexWrap="wrap">
                                            <Chip label={`Dahili: ${p.phone_number || '-'}`} size="small" sx={{ fontSize: '0.7rem', height: 22, bgcolor: '#f5f5f5' }} />
                                            <Chip label={`Oda: ${p.office_number || '-'}`} size="small" sx={{ fontSize: '0.7rem', height: 22, bgcolor: '#f5f5f5' }} />
                                        </Box>
                                    </Box>
                                </Paper>
                            </Grid>
                        ))}
                    </Grid>
                )}
            </Box>

          </Paper>
      ) : (
          <Box sx={{ mt: 8, textAlign: 'center', opacity: 0.6 }}>
              <Typography variant="h5" color="text.secondary" fontWeight="bold">Bölüm Seçimi Yapınız</Typography>
              <Typography color="text.secondary">
                  Detayları görüntülemek ve işlem yapmak için yukarıdaki arama çubuğundan bir bölüm seçin.
              </Typography>
          </Box>
      )}

      {/* --- MODALLAR --- */}
      <Dialog open={openAddDept} onClose={() => setOpenAddDept(false)} fullWidth maxWidth="xs">
        <DialogTitle>Yeni Bölüm Ekle</DialogTitle>
        <DialogContent>
            <TextField 
                autoFocus margin="dense" label="Bölüm Adı" fullWidth variant="outlined" 
                value={newDeptName} onChange={(e) => setNewDeptName(e.target.value)} 
            />
        </DialogContent>
        <DialogActions>
            <Button onClick={() => setOpenAddDept(false)} color="inherit">Vazgeç</Button>
            <Button onClick={handleCreateDept} variant="contained" sx={{ bgcolor: themeColor }}>Kaydet</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openAssign} onClose={() => setOpenAssign(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ pb: 1 }}>Akademisyen Ataması</DialogTitle>
        <DialogContent>
            <Alert severity="warning" sx={{ mb: 2 }}>
                <strong>{selectedDept?.department_name}</strong> bölümüne atama yapıyorsunuz. Hoca başka bir bölümde ise transfer edilecektir.
            </Alert>
            <FormControl fullWidth sx={{ mt: 1 }}>
                <InputLabel>Akademisyen Seçiniz</InputLabel>
                <Select value={profToAssign} label="Akademisyen Seçiniz" onChange={(e) => setProfToAssign(e.target.value)}>
                    {Array.isArray(allProfessors) && allProfessors.map(p => (
                        <MenuItem key={p.id} value={p.id} disabled={p.department_name === selectedDept?.department_name}>
                            {p.title} {p.first_name} {p.last_name} 
                            <Typography variant="caption" sx={{ ml: 1, color: 'text.secondary' }}>
                                ({p.department_name || "Bölümsüz"})
                            </Typography>
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>
        </DialogContent>
        <DialogActions>
            <Button onClick={() => setOpenAssign(false)} color="inherit">İptal</Button>
            <Button onClick={handleAssignProf} variant="contained" sx={{ bgcolor: themeColor }}>Atamayı Tamamla</Button>
        </DialogActions>
      </Dialog>

    </Container>
  );
}

export default Bolumler;