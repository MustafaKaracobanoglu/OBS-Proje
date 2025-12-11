import React, { useEffect, useState } from 'react';
import { 
  Container, Typography, Table, TableBody, TableCell, 
  TableContainer, TableHead, TableRow, Paper, Chip, 
  CircularProgress, Alert, Box, useTheme 
} from '@mui/material';
import { getMyGrades } from '../services/api';

function Notlarim() {
  const theme = useTheme();
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await getMyGrades();
        setGrades(data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const getLetterColor = (letter) => {
    if (['AA', 'BA', 'BB'].includes(letter)) return 'success';
    if (['CB', 'CC'].includes(letter)) return 'primary';
    if (['DC', 'DD'].includes(letter)) return 'warning';
    if (letter === 'FF' || letter === 'FD') return 'error';
    return 'default';
  };

  if (loading) return <Container sx={{ mt: 5, textAlign: 'center' }}><CircularProgress /></Container>;

  return (
    <Container sx={{ mt: 4, pb: 5 }} maxWidth="lg">
      
      {/* BAŞLIK */}
      <Box sx={{ mb: 3, borderBottom: `1px solid ${theme.palette.divider}`, pb: 1 }}>
        <Typography variant="h4" color="primary.main" fontWeight="bold">
            Transkript
        </Typography>
        <Typography variant="body2" color="text.secondary">
            Ders başarı durumunuz ve not dökümünüz.
        </Typography>
      </Box>

      {grades.length === 0 ? (
        <Alert severity="info" variant="outlined" sx={{ color: 'text.secondary', borderColor: 'divider' }}>
            Henüz kayıtlı bir dersiniz bulunmuyor.
        </Alert>
      ) : (
        <TableContainer component={Paper} sx={{ boxShadow: 0, border: `1px solid ${theme.palette.divider}`, borderRadius: 2 }}>
          <Table sx={{ minWidth: 700 }}>
            <TableHead sx={{ bgcolor: 'primary.main' }}> 
              <TableRow>
                <TableCell sx={{ color: 'primary.contrastText' }}>KOD</TableCell>
                <TableCell sx={{ color: 'primary.contrastText' }}>DERS ADI</TableCell>
                <TableCell sx={{ color: 'primary.contrastText' }} align="center">KREDİ</TableCell>
                <TableCell sx={{ color: 'primary.contrastText' }} align="center">VİZE 1</TableCell>
                <TableCell sx={{ color: 'primary.contrastText' }} align="center">VİZE 2</TableCell>
                <TableCell sx={{ color: 'primary.contrastText' }} align="center">FİNAL</TableCell>
                <TableCell sx={{ color: 'primary.contrastText' }} align="center">BÜT</TableCell>
                <TableCell sx={{ color: 'primary.contrastText' }} align="center">HARF</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {grades.map((item, index) => (
                <TableRow key={index} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                  <TableCell sx={{ fontWeight: 'bold', color: 'primary.main' }}>{item.course_code}</TableCell>
                  <TableCell>{item.course_name}</TableCell>
                  <TableCell align="center" sx={{ color: 'text.secondary' }}>{item.credits}</TableCell>
                  
                  <TableCell align="center">{item.grades['Vize 1']}</TableCell>
                  <TableCell align="center">{item.grades['Vize 2']}</TableCell>
                  <TableCell align="center">{item.grades['Final']}</TableCell>
                  <TableCell align="center" sx={{ color: item.grades['Büt'] !== '-' ? 'error.main' : 'inherit' }}>
                    {item.grades['Büt']}
                  </TableCell>

                  <TableCell align="center">
                    <Chip 
                      label={item.letter} 
                      color={getLetterColor(item.letter)} 
                      size="small"
                      variant={item.letter === '-' ? "outlined" : "filled"}
                      sx={{ fontWeight: 'bold', minWidth: '45px', borderRadius: 1 }} 
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Container>
  );
}

export default Notlarim;