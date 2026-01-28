import React, { useState } from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, MenuItem, Box, CircularProgress, 
  Stack, IconButton, Typography, Slide, InputAdornment
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import TitleIcon from "@mui/icons-material/Title";
import SubjectIcon from "@mui/icons-material/Subject";
import LowPriorityIcon from "@mui/icons-material/LowPriority";

import { createTicket } from "../services/api";

// Smooth slide-up transition
const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const CreateTicketModal = ({ open, onClose, onTicketCreated }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "Medium",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!formData.title || !formData.description) return;
    
    setLoading(true);
    try {
      const res = await createTicket(formData);
      if (res.success || res) {
        onTicketCreated();
        handleClose();
      }
    } catch (error) {
      console.error("Creation failed", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({ title: "", description: "", priority: "Medium" });
    onClose();
  };

  return (
    <Dialog 
      open={open} 
      onClose={handleClose} 
      fullWidth 
      maxWidth="sm"
      TransitionComponent={Transition}
      // PaperProps={{ 
      //   sx: { 
      //     borderRadius: 5, 
      //     p: 1,
      //     boxShadow: "0 24px 48px -12px rgba(0,0,0,0.18)"
      //   } 
      // }}
    >
      {/* HEADER */}
      <DialogTitle sx={{ m: 0, p: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h5" sx={{ fontWeight: 800, color: "#1e293b", letterSpacing: '-0.5px' }}>
          New Support Ticket
        </Typography>
        <IconButton onClick={handleClose} sx={{ color: "#94a3b8" }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      
      <DialogContent sx={{ p: 3 }}>
        <Stack spacing={3} sx={{ mt: 1 }}>
          {/* TICKET TITLE */}
          <TextField
            label="Subject"
            name="title"
            fullWidth
            placeholder="Summarize the issue..."
            value={formData.title}
            onChange={handleChange}
            // InputProps={{
            //   startAdornment: (
            //     <InputAdornment position="start">
            //       {/* <TitleIcon sx={{ color: '#6366f1', fontSize: 20 }} /> */}
            //     </InputAdornment>
            //   ),
            // }}
            sx={inputStyles}
          />
          
          {/* DESCRIPTION */}
          <TextField
            label="Detailed Description"
            name="description"
            fullWidth
            multiline
            rows={4}
            placeholder="Explain the problem in detail so our AI can triage correctly..."
            value={formData.description}
            onChange={handleChange}
            // InputProps={{
            //   startAdornment: (
            //     <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1.5 }}>
            //       {/* <SubjectIcon sx={{ color: '#6366f1', fontSize: 20 }} /> */}
            //     </InputAdornment>
            //   ),
            // }}
            sx={inputStyles}
          />

          {/* PRIORITY SELECT */}
          <TextField
            select
            label="Initial Priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            // InputProps={{
            //   startAdornment: (
            //     <InputAdornment position="start">
            //       <LowPriorityIcon sx={{ color: '#6366f1', fontSize: 20 }} />
            //     </InputAdornment>
            //   ),
            // }}
            sx={inputStyles}
          >
            <MenuItem value="Low">Low Priority</MenuItem>
            <MenuItem value="Medium">Medium Priority</MenuItem>
            <MenuItem value="High">High Priority</MenuItem>
          </TextField>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ p: 3, gap: 1 }}>
        <Button 
          onClick={handleClose} 
          sx={{ 
            color: "#64748b", 
            fontWeight: 700, 
            textTransform: 'none',
            px: 3
          }}
        >
          Discard
        </Button>
        
        <Button 
          variant="contained" 
          onClick={handleSubmit}
          disabled={loading || !formData.title || !formData.description}
          startIcon={loading ? null : <AutoAwesomeIcon />}
          sx={{ 
            bgcolor: "#6366f1", 
            borderRadius: 3, 
            px: 4, 
            py: 1.2, 
            textTransform: "none", 
            fontWeight: 800,
            fontSize: '0.95rem',
            boxShadow: '0 4px 14px 0 rgba(99, 102, 241, 0.39)',
            "&:hover": { bgcolor: "#4f46e5" },
            "&.Mui-disabled": { bgcolor: "#e2e8f0" }
          }}
        >
          {loading ? <CircularProgress size={24} color="inherit" /> : "Analyze & Create"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

/**
 * 🔹 REUSABLE INPUT STYLES (Modern SaaS Look)
 */
const inputStyles = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 3,
    backgroundColor: '#f8fafc',
    '& fieldset': { borderColor: '#e2e8f0' },
    '&:hover fieldset': { borderColor: '#cbd5e1' },
    '&.Mui-focused fieldset': { borderColor: '#6366f1' },
  },
  '& .MuiInputLabel-root': { fontWeight: 600, color: '#64748b' },
};

export default CreateTicketModal;