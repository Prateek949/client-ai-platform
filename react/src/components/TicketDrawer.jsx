import React, { useState, useEffect } from "react";
import {
  Drawer, Box, Typography, Stack, Chip, Select, MenuItem,
  Divider, FormControl, InputLabel, TextField, Button,
  IconButton, Backdrop, Grid,Switch
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome"; // For AI features
import { 
  Timeline, TimelineItem, TimelineSeparator, TimelineConnector, 
  TimelineContent, TimelineDot 
} from "@mui/lab";

const statuses = ["New", "Assigned", "In Progress", "Waiting", "Resolved", "Closed"];

const TicketDrawer = ({
  ticket,
  onClose,
  onStatusChange,
  onAssignAgent,
  onAddComment,
  // Pass these from TicketPage for Day 12 AI logic
  onAiGenerate,
  isGenerating = false 
}) => {
  if (!ticket) return null;

  const [status, setStatus] = useState(ticket.status || "New");
  const [agent, setAgent] = useState(ticket.assignedTo || "");
  const [comment, setComment] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  useEffect(() => {
    setStatus(ticket.status || "New");
    setAgent(ticket.assignedTo || "");
  }, [ticket]);

  const handleStatusChange = (e) => {
    const newStatus = e.target.value;
    setStatus(newStatus);
    if (onStatusChange) onStatusChange(ticket._id, newStatus);
  };

  return (
    <Drawer
      anchor="right"
      open={!!ticket}
      onClose={onClose}
      // 1. THIS CONFIGURATION HIDES DRAWER UNDER HEADER
      sx={{
        zIndex: (theme) => theme.zIndex.appBar - 1, 
        '& .MuiDrawer-paper': {
          width: { xs: '100%', sm: 450 },
          marginTop: '64px', // Standard height of MUI AppBar
          height: 'calc(100% - 64px)',
          boxShadow: '-8px 0 24px rgba(0,0,0,0.08)',
          borderLeft: '1px solid #e2e8f0',
        },
      }}
      // 2. MODERN FADE & BLUR BACKDROP
      slots={{ backdrop: Backdrop }}
      slotProps={{
        backdrop: {
          sx: {
            backgroundColor: 'rgba(15, 23, 42, 0.2)', // Modern Slate tint
            backdropFilter: 'blur(4px)', // Premium glass effect
          },
        },
      }}
    >
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        
        {/* HEADER: Title & Status */}
        <Box sx={{ p: 3, borderBottom: '1px solid #f1f5f9', bgcolor: '#f8fafc' }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
            <Box>
              <Chip 
                label={ticket.slaStatus} 
                size="small" 
                color={ticket.slaStatus === 'Breached' ? 'error' : 'success'}
                sx={{ fontWeight: 800, mb: 1, height: 20, fontSize: '0.65rem' }}
              />
              <Typography variant="h6" fontWeight={800} sx={{ color: '#1e293b', lineHeight: 1.2 }}>
                {ticket.title}
              </Typography>
            </Box>
            <IconButton onClick={onClose} size="small" sx={{ color: '#94a3b8' }}>
              <CloseIcon />
            </IconButton>
          </Stack>
        </Box>

        {/* SCROLLABLE CONTENT AREA */}
        <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 3 }}>
          <Stack spacing={4}>
            
            {/* ALERT BOX */}
            {ticket.slaStatus === "At Risk" && (
              <Box sx={{ bgcolor: '#fff7ed', p: 2, borderRadius: 2, border: '1px solid #fdba74' }}>
                <Typography variant="caption" sx={{ color: '#9a3412', fontWeight: 800, display: 'flex', gap: 1 }}>
                  ⚠️ URGENT: SLA Breach Imminent.
                </Typography>
              </Box>
            )}

            <Box>
              <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: 'uppercase' }}>Description</Typography>
              <Typography variant="body2" sx={{ mt: 1, color: '#475569', lineHeight: 1.6 }}>
                {ticket.description}
              </Typography>
            </Box>

            <Divider />

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Status</InputLabel>
                  <Select value={status} label="Status" onChange={handleStatusChange}>
                    {statuses.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Assign Agent"
                  size="small"
                  fullWidth
                  value={agent}
                  onChange={(e) => setAgent(e.target.value)}
                  onBlur={() => onAssignAgent(ticket._id, agent)}
                />
              </Grid>
            </Grid>

            {/* AI COMMENT BOX SECTION */}
            <Box>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="subtitle2" fontWeight={800} color="#1e293b">Team Comments</Typography>
                <Button 
                  size="small" 
                  startIcon={<AutoAwesomeIcon />} 
                  onClick={() => onAiGenerate(ticket._id)} // Connection for Day 12
                  sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.75rem' }}
                >
                  {isGenerating ? "Thinking..." : "AI Draft"}
                </Button>
              </Stack>
              <TextField
                placeholder="Write a response..."
                multiline
                rows={3}
                fullWidth
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                sx={{ bgcolor: 'white' }}
              />
              <Button
                variant="contained"
                fullWidth
                onClick={() => {
               onAddComment(ticket._id, comment, isInternal); // Pass the privacy flag
                setComment("");
                }}
                sx={{ mt: 2, bgcolor: '#6366f1', textTransform: 'none', fontWeight: 700 }}
              >
                Post Update
              </Button>
              <Stack direction="row" spacing={1} alignItems="center">
               <Typography variant="caption">Internal Note</Typography>
              <Switch 
                 size="small" 
                checked={isInternal} 
                onChange={(e) => setIsInternal(e.target.checked)} 
               />
              </Stack>

            </Box>

            {/* ACTIVITY TIMELINE */}
            <Box>
              <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: 'uppercase' }}>Activity History</Typography>
              <Timeline sx={{ p: 0, mt: 2, [`& .MuiTimelineItem-root:before`]: { display: 'none' } }}>
                {ticket.activityLog?.length > 0 ? (
                  [...ticket.activityLog].reverse().map((log, i) => (
                    <TimelineItem key={i}>
                      <TimelineSeparator>
                        <TimelineDot color="primary" variant="outlined" sx={{ p: 0.5 }} />
                        {i !== ticket.activityLog.length - 1 && <TimelineConnector />}
                      </TimelineSeparator>
                      <TimelineContent sx={{ py: '12px', px: 2 }}>
                        <Typography variant="body2" fontWeight={600}>{log.action}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(log.createdAt).toLocaleString()}
                        </Typography>
                      </TimelineContent>
                    </TimelineItem>
                  ))
                ) : (
                  <Typography variant="body2" color="text.secondary">No activity logs.</Typography>
                )}
              </Timeline>
            </Box>
          </Stack>
        </Box>

        {/* FIXED FOOTER */}
        <Box sx={{ p: 2, borderTop: '1px solid #f1f5f9', bgcolor: '#f8fafc', textAlign: 'right' }}>
           <Typography variant="caption" fontWeight={700} sx={{ color: ticket.remainingTimeHours < 2 ? '#ef4444' : '#64748b' }}>
              TIME TO BREACH: {ticket.remainingTimeHours} HOURS
           </Typography>
        </Box>
      </Box>
    </Drawer>
  );
};

export default TicketDrawer;