import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { ThemeProvider, CssBaseline } from '@mui/material'
import { createTheme } from '@mui/material/styles'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './AuthProvider.jsx'
import ThemeProviderWrapper from "./ThemeContext.jsx";
import { SearchProvider } from './SearchContext.jsx';
import './styles/global.css';

const theme = createTheme({
  palette: {
    mode:'light',
    primary: { main: '#d24119ff'},
    secondary: { main: '#ec6e48ff'}
  }
});



createRoot(document.getElementById('root')).render(
  <StrictMode>
  <ThemeProviderWrapper>
    <BrowserRouter>
      <AuthProvider>
        <SearchProvider>
          <App />
        </SearchProvider>
      </AuthProvider>
    </BrowserRouter>
  </ThemeProviderWrapper>
</StrictMode>
)
