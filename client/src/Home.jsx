import {
  Stack,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
} from "@mui/material";
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "./AuthProvider";
import { ThemeContext } from "./ThemeContext";
import { useSearch } from "./SearchContext";
import axios from "axios";
import IncidentForm from "./IncidentForm";
import styles from "./styles/Home.module.css";

export default function Home() {
  const { isLogged } = useContext(AuthContext);
  const { mode } = useContext(ThemeContext);
  const { searchQuery } = useSearch();
  const [incidents, setIncidents] = useState([]);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    async function fetchData() {
      if (isLogged) {
        try {
          const incidentList = await axios.get(
            "http://localhost:3001/api/incidents",
            { withCredentials: true }
          );
          setIncidents(incidentList.data.result || []);
        } catch (err) {
          console.error("Failed to fetch incidents:", err);
        }
      }
    }
    fetchData();
  }, [isLogged]);

 



  const handleDelete = async (sys_id) => {
    try {
      await axios.delete(`http://localhost:3001/api/incidents/${sys_id}`, {
        withCredentials: true,
      });
      setIncidents((prev) => prev.filter((inc) => inc.sys_id !== sys_id));
      alert("Incident deleted successfully!");
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete incident.");
    }
  };

  

  const handleEdit = (inc) => {
    setEditing(inc);
  };

  const handleIncidentAdded = (newIncident) => {
    setIncidents((prev) => [newIncident, ...prev]);
  };

  const handleEditComplete = () => {
    setEditing(null);

    async function refetch() {
      try {
        const incidentList = await axios.get(
          "http://localhost:3001/api/incidents",
          { withCredentials: true }
        );
        setIncidents(incidentList.data.result || []);
      } catch (err) {
        console.error("Failed to refetch incidents:", err);
      }
    }
    refetch();
  };

  const filteredIncidents = incidents.filter((inc) =>
    inc.number.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      {isLogged && (
        <div className={`${styles.container} ${styles[mode]}`}>
          <Stack spacing={3}>
          <Typography variant="h5">Incident Management</Typography>

          <IncidentForm
            onIncidentAdded={handleIncidentAdded}
            editingIncident={editing}
            onEditComplete={handleEditComplete}
          />

          <Grid container spacing={3} justifyContent="center">
            {filteredIncidents.map((inc) => (
              <Grid key={inc.sys_id} item>
                <Card className={`${styles.card} ${styles[mode]}`}>
                  <CardContent>
                    <Typography variant="h6">
                      Incident #: {inc.number}
                    </Typography>
                    <Typography variant="body2">
                      Description: {inc.short_description}
                    </Typography>
                    <Typography variant="body2">State: {inc.state}</Typography>
                    <Typography variant="body2">
                      Priority: {inc.priority}
                    </Typography>
                    <Stack direction="row" spacing={1} className={styles.cardActions}>
                      <Button
                        variant="contained"
                        color="success"
                        sx={{
                          border: mode === "dark" ? "2px solid #6a0dad" : "none",
                          "&:hover": {
                            border: mode === "dark" ? "2px solid #6a0dad" : "none",
                          },
                        }}
                        onClick={() => handleEdit(inc)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="contained"
                        color="error"
                        sx={{
                          border: mode === "dark" ? "2px solid #6a0dad" : "none",
                          "&:hover": {
                            border: mode === "dark" ? "2px solid #6a0dad" : "none",
                          },
                        }}
                        onClick={() => handleDelete(inc.sys_id)}
                      >
                        Delete
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
          </Stack>
        </div>
      )}
      {!isLogged && <Typography>Please log in</Typography>}
    </>
  );
}
