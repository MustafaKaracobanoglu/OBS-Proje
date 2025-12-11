import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light', 
    primary: {
      main: '#1a237e', 
      light: '#534bae',
      dark: '#000051',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#ed6c02', 
      light: '#ff9d3f',
      dark: '#b53d00',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f4f6f8', 
      paper: '#ffffff',   
    },
    text: {
      primary: '#1c1e21', 
      secondary: '#595f69',
    },
    divider: '#e0e0e0',
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 700, color: '#1a237e' },
    h6: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600, borderRadius: 8 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)', 
          border: '1px solid #e0e0e0',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: { boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }
      }
    },
    MuiTableCell: {
        styleOverrides: {
            head: {
                backgroundColor: '#1a237e', 
                color: '#ffffff',
                fontWeight: 'bold'
            }
        }
    }
  },
});

export default theme;