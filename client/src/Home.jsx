import {
  Stack,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  TextField,
} from "@mui/material";
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "./AuthProvider";
import axios from "axios";
import styles from "./styles/Home.module.css";

export default function Home() {
  const { isLogged } = useContext(AuthContext);
  const [incidents, setIncidents] = useState([]);
  const [formData, setFormData] = useState({
    impact: "",
    urgency: "",
    short_description: "",
  });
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

 
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Insert or update incident
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        // Update existing record
        await axios.put(
          `http://localhost:3001/api/incidents/${editing}`,
          formData,
          { withCredentials: true }
        );
        alert("Incident updated successfully!");
        
        // Update the incident in the local list immediately (don't fetch from server)
        setIncidents((prev) =>
          prev.map((inc) =>
            inc.sys_id === editing ? { ...inc, ...formData } : inc
          )
        );
      } else {
        // Insert new record and get response with created incident
        const response = await axios.post("http://localhost:3001/api/incidents", formData, {
          withCredentials: true,
        });
        
        // Add the newly created incident to the list immediately
        if (response.data.result) {
          setIncidents((prev) => [response.data.result, ...prev]);
        }
        
        alert("Incident inserted successfully!");
      }

      // Reset form
      setFormData({ impact: "", urgency: "", short_description: "" });
      setEditing(null);
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || "Failed to save incident";
      console.error("Save failed:", errorMsg);
      alert(`Error: ${errorMsg}`);
    }
  };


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
    setFormData({
      impact: inc.impact || "",
      urgency: inc.urgency || "",
      short_description: inc.short_description || "",
    });
    setEditing(inc.sys_id);
  };

  return (
    <>
      {isLogged && (
        <div className={styles.container}>
          <Stack spacing={3}>
          <Typography variant="h5">Incident Management</Typography>

         
          <form onSubmit={handleSubmit}>
            <Stack className={styles.formRow}>
              <TextField
                label="Impact"
                name="impact"
                value={formData.impact}
                onChange={handleChange}
                size="small"
              />
              <TextField
                label="Urgency"
                name="urgency"
                value={formData.urgency}
                onChange={handleChange}
                size="small"
              />
              <TextField
                label="Short Description"
                name="short_description"
                value={formData.short_description}
                onChange={handleChange}
                size="small"
                className={styles.textFieldWide}
              />
              <Button type="submit" variant="contained" color="primary">
                {editing ? "Update Incident" : "Insert Incident"}
              </Button>
            </Stack>
          </form>

        
          <Grid container spacing={3} justifyContent="center">
            {incidents.map((inc) => (
              <Grid key={inc.sys_id} item>
                <Card className={styles.card}>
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
                        onClick={() => handleEdit(inc)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="contained"
                        color="error"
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
