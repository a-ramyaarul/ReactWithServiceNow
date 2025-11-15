import { createContext, useMemo, useState } from "react";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { CssBaseline } from "@mui/material";

export const ThemeContext = createContext();

export default function ThemeProviderWrapper({ children }) {
  const [mode, setMode] = useState("light");

  const toggleTheme = () => {
    setMode((prev) => (prev === "light" ? "dark" : "light"));
  };

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: { main: "rgba(199, 24, 202, 0.864)" },
          secondary: { main: "#9c27b0" },
          background: {
            default: mode === "light" ? "rgba(255, 255, 255, 0.1)" : "#000000",
            paper: mode === "light" ? "rgba(255, 255, 255, 0.2)" : "rgba(255, 255, 255, 0.1)",
          },
          text: {
            primary: "#ffffff",
            secondary: "#f0f0f0",
          },
        },
        typography: {
          fontFamily: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial",
        },
        components: {
          MuiAppBar: {
            styleOverrides: {
              root: {
                backgroundColor: mode === "light" ? "rgba(255, 255, 255, 0.1)" : "rgba(255, 255, 255, 0.1)",
                backdropFilter: "blur(10px)",
                borderBottom: mode === "light" ? "1px solid #ffffff" : "1px solid rgba(199, 24, 202, 0.864)",
                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
              },
            },
          },
          MuiPaper: {
            styleOverrides: {
              root: {
                backgroundColor: mode === "light" ? "rgba(255, 255, 255, 0.1)" : "rgba(255, 255, 255, 0.1)",
                backdropFilter: "blur(10px)",
                border: mode === "light" ? "1px solid #ffffff" : "1px solid rgba(199, 24, 202, 0.864)",
                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
              },
            },
          },
          MuiCard: {
            styleOverrides: {
              root: {
                backgroundColor: mode === "light" ? "rgba(255, 255, 255, 0.1)" : "rgba(255, 255, 255, 0.1)",
                backdropFilter: "blur(10px)",
                border: mode === "light" ? "1px solid #ffffff" : "1px solid rgba(199, 24, 202, 0.864)",
                boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
              },
            },
          },
        },
      }),
    [mode]
  );

  
  const bodyStyles = {
    '--bg': mode === 'light' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#000000',
  };

  if (typeof document !== 'undefined') {
    Object.entries(bodyStyles).forEach(([key, value]) => {
      document.body.style.setProperty(key, value);
    });
  }

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
}
