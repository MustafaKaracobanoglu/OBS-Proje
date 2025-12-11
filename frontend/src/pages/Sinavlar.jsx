import React, { useEffect, useState, useRef } from 'react';
import { 
  Container, Typography, Button, Grid, Paper, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Dialog, DialogTitle, DialogContent, DialogActions, 
  TextField, FormControl, InputLabel, Select, MenuItem, CircularProgress, IconButton, Tooltip, Box, Alert
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EventIcon from '@mui/icons-material/Event';
import EditIcon from '@mui/icons-material/Edit'; 
import DeleteIcon from '@mui/icons-material/Delete'; 
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom'; 

import { 
  getExams, getCourses, addExam, updateExam, deleteExam, getUserRole 
} from '../services/api';

import { useLocation } from 'react-router-dom';

function Sinavlar() {
  const [exams, setExams] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const roleId = getUserRole();
  const isAdmin = roleId === 1; 
  const canEdit = isAdmin; 

  const location = useLocation();
  const highlightId = location.state?.highlightId; 
  const highlightedRowRef = useRef(null); 

  const [openExamModal, setOpenExamModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedExamId, setSelectedExamId] = useState(null);

  const [examType, setExamType] = useState("Vize");
  const [examDate, setExamDate] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("");
  const [classroom, setClassroom] = useState(""); 

  const verileriYukle = async () => {
    try {
      setLoading(true);
      const [examsData, coursesData] = await Promise.all([
          getExams(), 
          getCourses(1, 1000) 
      ]);
      
      // Güvenli veri atama
      let safeExams = [];
      if (examsData && Array.isArray(examsData)) {
          safeExams = examsData;
      } else if (examsData && examsData.exams && Array.isArray(examsData.exams)) {
          safeExams = examsData.exams;
      }
      setExams(safeExams);

      let safeCourses = [];
      if (coursesData && Array.isArray(coursesData)) {
          safeCourses = coursesData;
      } else if (coursesData && coursesData.courses && Array.isArray(coursesData.courses)) {
          safeCourses = coursesData.courses;
      }
      setCourses(safeCourses);
      
      setLoading(false);
    } catch (err) { 
        console.error("Veri yükleme hatası:", err);
        setExams([]);
        setCourses([]);
        setLoading(false); 
    }
  };

  useEffect(() => { verileriYukle(); }, []);

  useEffect(() => {
    if (!loading && highlightId && highlightedRowRef.current) {
        setTimeout(() => {
            highlightedRowRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
    }
  }, [loading, highlightId]);

  const handleOpenAdd = () => {
      setIsEditMode(false);
      setExamType("Vize"); 
      setExamDate(""); 
      setSelectedCourse("");
      setClassroom(""); 
      setOpenExamModal(true);
  };

  const handleOpenEdit = (exam) => {
      setIsEditMode(true);
      setSelectedExamId(exam.id);
      setExamType(exam.exam_type);
      setExamDate(exam.exam_date || "");
      setSelectedCourse(exam.course_id); 
      setClassroom(exam.classroom || ""); 
      setOpenExamModal(true);
  };

  const handleSave = async () => {
    if (!selectedCourse || !examDate) { alert("Eksik bilgi."); return; }
    try {
      if (isEditMode) {
          await updateExam(selectedExamId, { exam_type: examType, exam_date: examDate, classroom: classroom });
          alert("Sınav güncellendi.");
      } else {
          await addExam({ exam_type: examType, exam_date: examDate, course_id: selectedCourse, classroom: classroom });
          alert("Sınav oluşturuldu.");
      }
      setOpenExamModal(false);
      verileriYukle();
    } catch (err) { alert("İşlem başarısız."); }
  };

  const handleDelete = async (id) => {
      if(window.confirm("Bu sınavı takvimden kaldırmak istediğinize emin misiniz?")) {
          try {
              await deleteExam(id);
              verileriYukle();
          } catch(err) { alert("Silinemedi."); }
      }
  };

  // --- TARİH VE SAAT AYIRMA FONKSİYONLARI ---
  const getDateOnly = (isoString) => {
    if (!isoString) return "-";
    try {
        const d = new Date(isoString);
        return d.toLocaleDateString('tr-TR');
    } catch (e) { return "-"; }
  };

  const getTimeOnly = (isoString) => {
    if (!isoString) return "-";
    try {
        const d = new Date(isoString);
        return d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return "-"; }
  };

  if (loading) return <Container sx={{ mt: 4, textAlign: 'center' }}><CircularProgress /></Container>;

  return (
    <Container sx={{ mt: 4 }}>
      <Grid container alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
        <Typography variant="h4">Sınav Takvimi</Typography>
        {canEdit && (
          <Button variant="contained" color='secondary' startIcon={<AddIcon />} onClick={handleOpenAdd}>
            Sınav Oluştur
          </Button>
        )}
      </Grid>

      {highlightId && (
          <Alert severity="info" sx={{ mb: 2, border: '1px solid #0288d1' }}>
              Seçilen sınav aşağıda işaretlenmiştir.
          </Alert>
      )}

      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }}>
          <TableHead sx={{ bgcolor: '#1a237e' }}>
            <TableRow>
              <TableCell sx={{ color: 'white' }}><strong>Ders Bilgisi</strong></TableCell>
              <TableCell sx={{ color: 'white' }}><strong>Sınav Türü</strong></TableCell>
              {/* AYRILMIŞ SÜTUNLAR */}
              <TableCell sx={{ color: 'white' }}><strong>Tarih</strong></TableCell>
              <TableCell sx={{ color: 'white' }}><strong>Saat</strong></TableCell>
              
              <TableCell sx={{ color: 'white' }}><strong>Derslik</strong></TableCell>
              {canEdit && <TableCell sx={{ color: 'white' }} align="right"><strong>Düzenle</strong></TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {(!exams || exams.length === 0) ? (
              <TableRow><TableCell colSpan={6} align="center">Kayıtlı sınav yok.</TableCell></TableRow>
            ) : (
              exams.map((exam) => {
                const isHighlighted = exam.id === highlightId;

                return (
                    <TableRow 
                        key={exam.id} 
                        ref={isHighlighted ? highlightedRowRef : null}
                        hover
                        sx={{ 
                            backgroundColor: isHighlighted ? 'rgba(211, 47, 47, 0.08)' : 'inherit',
                            boxShadow: isHighlighted ? 'inset 0 0 0 2px #d32f2f' : 'none',
                            transition: 'background-color 0.5s',
                            '& td': {
                                color: isHighlighted ? '#d32f2f' : 'inherit',
                                fontWeight: isHighlighted ? 'bold' : 'normal'
                            }
                        }}
                    >
                      <TableCell>
                        <Grid container alignItems="center">
                            <EventIcon color={isHighlighted ? "error" : "action"} sx={{ mr: 1, fontSize: 24 }} />
                            <Box>
                                <Typography variant="subtitle2" fontWeight="bold">{exam.course_name}</Typography>
                                <Typography variant="caption" color={isHighlighted ? "error" : "text.secondary"}>{exam.professor_name}</Typography>
                            </Box>
                        </Grid>
                      </TableCell>
                      <TableCell>{exam.exam_type}</TableCell>
                      
                      {/* TARİH HÜCRESİ */}
                      <TableCell sx={{ fontWeight: '500' }}>
                          {getDateOnly(exam.exam_date)}
                      </TableCell>
                      
                      {/* SAAT HÜCRESİ */}
                      <TableCell>
                          {getTimeOnly(exam.exam_date)}
                      </TableCell>
                      
                      <TableCell>
                          {exam.classroom ? (
                              <Box display="flex" alignItems="center" gap={0.5}>
                                  <MeetingRoomIcon fontSize="small" color="action" />
                                  <Typography variant="body2">{exam.classroom}</Typography>
                              </Box>
                          ) : (
                              <Typography variant="caption" color="text.secondary">-</Typography>
                          )}
                      </TableCell>

                      {canEdit && (
                        <TableCell align="right">
                            <Tooltip title="Düzenle">
                              <IconButton color="primary" onClick={() => handleOpenEdit(exam)}>
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Takvimden Kaldır">
                              <IconButton color="error" onClick={() => handleDelete(exam.id)}>
                                <DeleteIcon />
                              </IconButton>
                            </Tooltip>
                        </TableCell>
                      )}
                    </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openExamModal} onClose={() => setOpenExamModal(false)} fullWidth maxWidth="sm">
        <DialogTitle>{isEditMode ? "Sınavı Düzenle" : "Yeni Sınav Planla"}</DialogTitle>
        <DialogContent>
          <FormControl fullWidth margin="normal">
            <InputLabel>Ders Seçiniz</InputLabel>
            <Select 
                value={selectedCourse} 
                label="Ders Seçiniz" 
                onChange={(e) => setSelectedCourse(e.target.value)}
                disabled={isEditMode} 
            >
              {courses.map((c) => (<MenuItem key={c.id} value={c.id}>{c.course_code} - {c.course_name}</MenuItem>))}
            </Select>
          </FormControl>
          <FormControl fullWidth margin="normal">
            <InputLabel>Sınav Türü</InputLabel>
            <Select value={examType} label="Sınav Türü" onChange={(e) => setExamType(e.target.value)}>
              <MenuItem value="Vize">Vize</MenuItem> 
              <MenuItem value="Vize 2">Vize 2</MenuItem> 
              <MenuItem value="Final">Final</MenuItem> 
              <MenuItem value="Bütünleme">Bütünleme</MenuItem>
            </Select>
          </FormControl>
          
          <Box display="flex" gap={2}>
              <TextField 
                margin="normal" label="Sınav Tarihi" type="datetime-local" 
                fullWidth InputLabelProps={{ shrink: true }} 
                value={examDate} onChange={(e) => setExamDate(e.target.value)} 
              />
          </Box>

          <TextField 
            margin="normal" 
            label="Derslik / Sınıf (İsteğe Bağlı)" 
            fullWidth 
            placeholder="Örn: B-204"
            value={classroom} 
            onChange={(e) => setClassroom(e.target.value)}
            InputProps={{
                startAdornment: <MeetingRoomIcon color="action" sx={{ mr: 1 }} />
            }}
          />

        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenExamModal(false)} color="error">İptal</Button>
          <Button onClick={handleSave} variant="contained" color='secondary'>Kaydet</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default Sinavlar;