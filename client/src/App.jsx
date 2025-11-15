import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  IconButton,
  Tooltip,
  TextField,
  InputAdornment,
} from "@mui/material";
import { Link, Routes, Route, Outlet } from "react-router-dom";
import Home from "./Home.jsx";
import About from "./About.jsx";
import NotFound from "./NotFound.jsx";
import styles from "./styles/App.module.css";
import { AuthContext } from "./AuthProvider.jsx";
import { ThemeContext } from "./ThemeContext.jsx";
import { useSearch } from "./SearchContext.jsx";
import { useContext } from "react";
import { DarkMode, LightMode, Search } from "@mui/icons-material";
import { useTheme } from "@mui/material/styles";

function App() {
  function Layout() {
    const { isLogged, logout, login } = useContext(AuthContext);
    const { mode, toggleTheme } = useContext(ThemeContext);
    const { searchQuery, setSearchQuery } = useSearch();
    const theme = useTheme();

    return (
      <>
        <AppBar
          position="fixed"
          sx={{
            backgroundColor: "rgba(255, 255, 255, 0.1)", 
            backdropFilter: "blur(10px)",
            borderBottom: mode === "light" ? "1px solid #ffffff" : "1px solid rgba(199, 24, 202, 0.864)",
            color: "#ffffff",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)", 
          }}
        >
          <Toolbar sx={{ justifyContent: "space-between", gap: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: "bold", minWidth: 120 }}>
              BrightSpeed
            </Typography>

            {isLogged && (
              <TextField
                variant="outlined"
                size="small"
                placeholder="Search incident number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search sx={{ color: "inherit" }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                  borderRadius: 1,
                  "& .MuiOutlinedInput-root": {
                    color: "inherit",
                    "& fieldset": {
                      borderColor: "rgba(255, 255, 255, 0.3)",
                    },
                    "&:hover fieldset": {
                      borderColor: "rgba(255, 255, 255, 0.5)",
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: "rgba(255, 255, 255, 0.7)",
                    },
                  },
                  "& .MuiInputBase-input::placeholder": {
                    color: "rgba(255, 255, 255, 0.7)",
                  },
                }}
              />
            )}

            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", justifyContent: "flex-end", flex: 1 }}>
              {isLogged ? (
                <>
                  <Link className={`${styles.link} ${styles[mode]}`} to="/">
                    Home
                  </Link>
                  <Link className={`${styles.link} ${styles[mode]}`} to="/about">
                    About
                  </Link>
                  <Link className={`${styles.link} ${styles[mode]}`} to="/does-not-exist">
                    404 Test
                  </Link>
                  <Link className={`${styles.link} ${styles[mode]}`} onClick={logout}>
                    Logout
                  </Link>
                </>
              ) : (
                <Link className={`${styles.link} ${styles[mode]}`} onClick={login}>
                  Login with ServiceNow
                </Link>
              )}

              <Tooltip title={`Switch to ${mode === "light" ? "dark" : "light"} mode`} arrow>
                <IconButton
                  sx={{
                    ml: 1,
                    color: "inherit",
                    padding: "0.5rem",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      backgroundColor: "rgba(255, 255, 255, 0.2)",
                      transform: "rotate(20deg)",
                    },
                  }}
                  onClick={toggleTheme}
                >
                  {mode === "light" ? (
                    <DarkMode sx={{ fontSize: "1.5rem" }} />
                  ) : (
                    <LightMode sx={{ fontSize: "1.5rem", color: "#FFD700" }} />
                  )}
                </IconButton>
              </Tooltip>
            </div>
          </Toolbar>
        </AppBar>

        <Container sx={{ mt: 10, backgroundColor: "transparent", minHeight: "100vh" }}>
          <Outlet />
        </Container>
      </>
    );
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
