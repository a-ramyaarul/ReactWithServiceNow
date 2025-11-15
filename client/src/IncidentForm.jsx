import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState, useContext } from "react";
import axios from "axios";
import { ThemeContext } from "./ThemeContext";
import styles from "./styles/IncidentForm.module.css";

const impactOptions = ["Low", "Medium", "High"];
const urgencyOptions = ["Low", "Medium", "High"];

export default function IncidentForm({ onIncidentAdded, editingIncident, onEditComplete }) {
  const { mode } = useContext(ThemeContext);
  const [formData, setFormData] = useState({
    impact: "",
    urgency: "",
    short_description: "",
  });

  useEffect(() => {
    if (editingIncident) {
      setFormData({
        impact: editingIncident.impact || "",
        urgency: editingIncident.urgency || "",
        short_description: editingIncident.short_description || "",
      });
    } else {
      setFormData({ impact: "", urgency: "", short_description: "" });
    }
  }, [editingIncident]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingIncident) {
        await axios.put(
          `http://localhost:3001/api/incidents/${editingIncident.sys_id}`,
          formData,
          { withCredentials: true }
        );
        alert("Incident updated successfully!");
        if (onEditComplete) onEditComplete();
      } else {
        const response = await axios.post("http://localhost:3001/api/incidents", formData, {
          withCredentials: true,
        });
        if (response.data.result) {
          if (onIncidentAdded) onIncidentAdded(response.data.result);
        }
        alert("Incident created successfully!");
      }
      setFormData({ impact: "", urgency: "", short_description: "" });
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || "Failed to save incident";
      console.error("Save failed:", errorMsg);
      alert(`Error: ${errorMsg}`);
    }
  };

  return (
    <Paper elevation={3} className={`${styles.formContainer} ${styles[mode]}`}>
      <Box p={3}>
        <Typography variant="h6" gutterBottom>
          {editingIncident ? "Edit Incident" : "Create New Incident"}
        </Typography>
        <form onSubmit={handleSubmit}>
          <Stack spacing={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Impact</InputLabel>
              <Select
                name="impact"
                value={formData.impact}
                onChange={handleChange}
                label="Impact"
              >
                {impactOptions.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth size="small">
              <InputLabel>Urgency</InputLabel>
              <Select
                name="urgency"
                value={formData.urgency}
                onChange={handleChange}
                label="Urgency"
              >
                {urgencyOptions.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Short Description"
              name="short_description"
              value={formData.short_description}
              onChange={handleChange}
              fullWidth
              size="small"
              multiline
              rows={3}
            />
            <Button type="submit" variant="contained" color="primary" fullWidth className={`${styles.submitButton} ${styles[mode]}`}>
              {editingIncident ? "Update Incident" : "Create Incident"}
            </Button>
          </Stack>
        </form>
      </Box>
    </Paper>
  );
}
