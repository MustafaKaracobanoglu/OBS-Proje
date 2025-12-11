import React, { useEffect, useState } from 'react';
import { 
  Container, Typography, Card, CardContent, CircularProgress, Alert, Button, Dialog, 
  DialogTitle, DialogContent, TextField, DialogActions, Box, IconButton, Divider, 
  TablePagination, Chip, Tooltip, Avatar 
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import CampaignIcon from '@mui/icons-material/Campaign';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DownloadIcon from '@mui/icons-material/Download';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import AttachFileIcon from '@mui/icons-material/AttachFile';

import { 
  getAnnouncements, addAnnouncement, deleteAnnouncement, 
  getUserRole, getCurrentUserId 
} from '../services/api';

// --- ALT BİLEŞEN: DUYURU KARTI ---
const DuyuruKarti = ({ duyuru, isAdmin, myId, onDelete }) => {
  const [expanded, setExpanded] = useState(false);
  const maxLength = 250;
  
  const isLong = duyuru.content.length > maxLength;
  const displayText = expanded ? duyuru.content : duyuru.content.substring(0, maxLength) + (isLong ? "..." : "");

  const formatDate = (isoString) => {
    if (!isoString) return "";
    const date = new Date(isoString);
    return date.toLocaleDateString('tr-TR') + ' ' + date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  };

  const truncateFileName = (name) => {
    if (!name) return "";
    return name.length > 30 ? name.substring(0, 20) + "..." + name.slice(-5) : name;
  };

  const hasFile = duyuru.file_url || duyuru.file_name;

  return (
    <Card sx={{ 
        mb: 3, 
        borderLeft: '6px solid #1a237e', 
        boxShadow: 2, 
        borderRadius: 2,
        backgroundColor: 'background.paper' 
    }}>
      <CardContent>
        
        {/* ÜST BAŞLIK ALANI */}
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box display="flex" alignItems="center" gap={2} sx={{ maxWidth: '90%' }}>
             <Avatar sx={{ bgcolor: '#e8eaf6', color: '#1a237e' }}>
                <CampaignIcon />
             </Avatar>
             <Box sx={{ minWidth: 0 }}>
                <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
                    <Typography variant="h6" fontWeight="bold" sx={{ lineHeight: 1.2, wordBreak: 'break-word', color: '#1a237e' }}>
                        {duyuru.title}
                    </Typography>
                    
                    {/* EKLENTİ ROZETİ */}
                    {hasFile && (
                        <Chip 
                            label="Eklenti" 
                            size="small" 
                            icon={<AttachFileIcon style={{fontSize: 16}} />} 
                            color="default" 
                            variant="outlined" 
                            sx={{ height: 22, fontSize: '0.7rem', borderColor: '#9e9e9e' }} 
                        />
                    )}
                </Box>
                <Typography variant="caption" color="text.secondary">
                  {formatDate(duyuru.date_posted)} • <span style={{color: '#ed6c02', fontWeight: 'bold'}}>{duyuru.author_name}</span>
                </Typography>
             </Box>
          </Box>

          {(isAdmin || duyuru.author_id === myId) && (
            <Tooltip title="Duyuruyu Sil">
                <IconButton color="error" onClick={() => onDelete(duyuru.id)} size="small">
                    <DeleteIcon />
                </IconButton>
            </Tooltip>
          )}
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* METİN İÇERİĞİ */}
        <Typography 
            variant="body1" 
            sx={{ 
                whiteSpace: 'pre-line', 
                color: '#333', 
                wordBreak: 'break-word'
            }}
        >
          {displayText}
        </Typography>

        {isLong && (
          <Button 
            size="small" 
            onClick={() => setExpanded(!expanded)}
            endIcon={expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
            sx={{ mt: 1, textTransform: 'none', color: '#1a237e' }}
          >
            {expanded ? "Daha Az Göster" : "Devamını Oku"}
          </Button>
        )}

        {/* --- EKLENTİ KUTUSU (AYDINLIK MOD) --- */}
        {hasFile && (
            <Box sx={{ 
                mt: 3, p: 2, 
                bgcolor: '#f5f5f5', 
                borderRadius: 2, 
                border: '1px solid #e0e0e0', 
                display: 'flex', flexDirection: 'column', gap: 1.5 
            }}>
                
                <Box display="flex" alignItems="center" gap={1}>
                    <AttachFileIcon color="action" fontSize="small" />
                    <Tooltip title={duyuru.file_name || "Dosya"} placement="top">
                        <Typography 
                            variant="subtitle2" 
                            fontWeight="bold" 
                            color="text.primary"
                            sx={{ cursor: 'help', wordBreak: 'break-all' }}
                        >
                            {truncateFileName(duyuru.file_name || "Dosya")}
                        </Typography>
                    </Tooltip>
                </Box>
                
                <Box display="flex" gap={1} flexWrap="wrap">
                    <Button 
                        variant="outlined" size="small" 
                        startIcon={<VisibilityIcon />}
                        href={duyuru.view_url} target="_blank" rel="noopener noreferrer"
                        sx={{ textTransform: 'none', color: '#1a237e', borderColor: '#1a237e' }}
                    >
                        Görüntüle
                    </Button>
                    
                    <Button 
                        variant="contained" size="small" 
                        startIcon={<DownloadIcon />}
                        href={duyuru.download_url} 
                        sx={{ textTransform: 'none', bgcolor: '#1a237e', '&:hover': { bgcolor: '#000051' } }}
                    >
                        İndir
                    </Button>
                </Box>
            </Box>
        )}

      </CardContent>
    </Card>
  );
};

// --- ANA SAYFA ---
function Duyurular() {
  const [duyurular, setDuyurular] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [file, setFile] = useState(null); 

  const roleId = getUserRole();
  const myId = getCurrentUserId(); 
  const isAdmin = roleId === 1;
  const canCreate = roleId === 1 || roleId === 2; 

  const veriCek = async () => {
    try {
      setLoading(true);
      const data = await getAnnouncements(page + 1, rowsPerPage);
      setDuyurular(data.announcements);
      setTotalCount(data.total);
      setLoading(false);
    } catch (err) {
      setLoading(false);
    }
  };

  useEffect(() => { veriCek(); }, [page, rowsPerPage]);

  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSave = async () => {
    try {
      await addAnnouncement(title, content, file); 
      setTitle(""); setContent(""); setFile(null); 
      setOpen(false); 
      veriCek();
    } catch (err) { alert("Ekleme başarısız!"); }
  };

  const handleDelete = async (id) => {
    if(window.confirm("Silmek istiyor musunuz?")) {
        try { await deleteAnnouncement(id); veriCek(); } catch(err) { alert("Silinemedi."); }
    }
  };

  if (loading) return <Container sx={{ mt: 4, textAlign: 'center' }}><CircularProgress /></Container>;

  return (
    <Container sx={{ mt: 4, pb: 5 }} maxWidth="md">
      
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Typography variant="h4" color="primary">Güncel Duyurular</Typography>
        {canCreate && (
          <Button 
            variant="contained" 
            color="secondary" 
            startIcon={<AddIcon />} 
            onClick={() => setOpen(true)}
          >
            Yeni Duyuru
          </Button>
        )}
      </Box>

      {duyurular.length === 0 ? (
        <Alert severity="info">Henüz hiç duyuru yok.</Alert>
      ) : (
        <>
          {duyurular.map((duyuru) => (
            <DuyuruKarti 
              key={duyuru.id} 
              duyuru={duyuru} 
              isAdmin={isAdmin} 
              myId={myId} 
              onDelete={handleDelete} 
            />
          ))}

          <TablePagination
            component="div"
            count={totalCount}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            labelRowsPerPage="Sayfa başına:"
            rowsPerPageOptions={[5, 10, 20]}
            sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}
          />
        </>
      )}

      {/* EKLEME PENCERESİ */}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Yeni Duyuru Oluştur</DialogTitle>
        <DialogContent>
          <TextField autoFocus margin="dense" label="Başlık" fullWidth variant="outlined" value={title} onChange={(e) => setTitle(e.target.value)} />
          <TextField margin="dense" label="İçerik" fullWidth multiline rows={6} variant="outlined" value={content} onChange={(e) => setContent(e.target.value)} />
          
          <Box mt={2} display="flex" alignItems="center" gap={2} p={2} border="1px dashed #bdbdbd" borderRadius={2}>
            <Button
                variant="contained"
                component="label"
                color="secondary"
                startIcon={<UploadFileIcon />}
            >
                Dosya Seç
                <input
                    type="file"
                    hidden
                    onChange={(e) => {
                        if (e.target.files.length > 0) setFile(e.target.files[0]);
                    }}
                />
            </Button>
            {file ? (
                <Typography variant="body2" color="success.main" fontWeight="bold">
                    ✅ {file.name}
                </Typography>
            ) : (
                <Typography variant="body2" color="text.secondary">
                    (İsteğe bağlı PDF, Resim vb.)
                </Typography>
            )}
          </Box>

        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)} color="error">İptal</Button>
          <Button onClick={handleSave} variant="contained">Kaydet</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default Duyurular;