import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box, Container, Grid, Card, Stack, Typography,
  Avatar, Chip, Divider, TextField, Button,
  CircularProgress, LinearProgress
} from "@mui/material";
import {
  ArrowBackIosNew,
  Send,
  AutoAwesome,
  ChatOutlined,
  CheckCircle
} from "@mui/icons-material";

import DashboardLayout from "../Template/DashBoardLayout";
import { getTicketById, addComment } from "../services/api";
import { useAuth } from "../context/AuthContext";

/* ===================== THEME & CONSTANTS ===================== */
const THEME = {
  primary: "#6366f1",
  success: "#10b981",
  bg: "#f1f5f9",
  border: "#e2e8f0",
  textMain: "#0f172a",
  textSec: "#64748b"
};

// Match these exactly to your Backend Statuses
const TICKET_STEPS = ["New", "Assigned", "In Progress", "Resolved"];

/* ===================== MAIN ===================== */
const TicketDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [ticket, setTicket] = useState(null);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchTicket = useCallback(async () => {
    try {
      const res = await getTicketById(id);
      const data = res.data || res;
      setTicket(data);
      console.log("Ticket Data:", data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  // Updated logic to match the "In Progress" status from your API
  const calculateProgress = (status) => {
    const index = TICKET_STEPS.indexOf(status);
    if (index === -1) return 0;
    return Math.round((index / (TICKET_STEPS.length - 1)) * 100);
  };

  useEffect(() => {
    fetchTicket();
  }, [fetchTicket]);

  const sendComment = async () => {
    if (!comment.trim()) return;
    await addComment(id, comment);
    setComment("");
    fetchTicket();
  };

  if (loading) {
    return (
      <Box sx={{ height: "100vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <DashboardLayout>
      <Box sx={{ bgcolor: THEME.bg, minHeight: "auto" }}>
        <Container >

          {/* HEADER */}
          <Card sx={{ p: 4, mb: 4, mt: 1, borderRadius: 4 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Button
                startIcon={<ArrowBackIosNew fontSize="small" />}
                onClick={() => navigate("/portal")}
              >
                Back to Portal
              </Button>
              <Chip label={ticket.status} color="primary" />
            </Stack>

            <Typography variant="h4" fontWeight={900} mt={2}>
              {ticket.title}
            </Typography>

            <Typography color="text.secondary" mt={1}>
              {ticket.description}
            </Typography>

            <Divider sx={{ my: 3 }} />
            <ResolutionRoadmap status={ticket.status} />
          </Card>

          <Grid container spacing={5} sx={{ width: "100vw" }}>
            {/* CHAT */}
            <Grid item >
              <Card sx={{ borderRadius: 4, minWidth: 650, mb: 2 }}>
                <Box sx={{ p: 3, borderBottom: `1px solid ${THEME.border}` }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <ChatOutlined />
                    <Typography fontWeight={800}>Conversation</Typography>
                  </Stack>
                </Box>

                <Box sx={{ p: 3, minHeight: 400 }}>
                  <Stack spacing={3}>
                    {ticket.comments?.map((c, i) => (
                      <ChatBubble
                        key={i}
                        comment={c}
                        isMe={c.author === user?.name}
                      />
                    ))}
                  </Stack>
                </Box>

                <Divider />

                <Box sx={{ p: 3 }}>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    placeholder="Write a reply..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                  <Stack alignItems="flex-end" mt={2}>
                    <Button
                      variant="contained"
                      endIcon={<Send />}
                      onClick={sendComment}
                    >
                      Send
                    </Button>
                  </Stack>
                </Box>
              </Card>
            </Grid>

            {/* SIDEBAR */}
            <Grid item sx={{ mt: 0, width: 300 }}>
              <Stack spacing={3}>

                <Card sx={{ p: 3, borderRadius: 4, minWidth: 400, minHeight: 80 }}>
                  <Typography variant="caption" fontWeight={800}>
                    ASSIGNED AGENT
                  </Typography>
                  <Stack direction="row" spacing={2} mt={2}>
                    <Avatar>{ticket.assignedTo?.[0] || "A"}</Avatar>
                    <Box>
                      <Typography fontWeight={800}>
                        {ticket.assignedTo || "AI Triage"}
                      </Typography>
                      <Typography variant="caption" color={THEME.success}>
                        Active
                      </Typography>
                    </Box>
                  </Stack>
                </Card>

                <Card sx={{ p: 3, borderRadius: 4, minWidth: 400, minHeight: 80 }}>
                  <Typography variant="caption" fontWeight={800}>
                    PROGRESS
                  </Typography>

                  {(() => {
                    const displayProgress = ticket.progress ?? calculateProgress(ticket.status);
                    return (
                      <>
                        <Typography fontWeight={800} mt={1}>
                          {displayProgress}%
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={displayProgress}
                          sx={{ mt: 1, height: 8, borderRadius: 5 }}
                        />
                      </>
                    );
                  })()}
                </Card>

                <Card sx={{ p: 3, bgcolor: "#1e293b", color: "white", borderRadius: 4, minWidth: 400, minHeight: 80 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <AutoAwesome sx={{ color: THEME.success }} />
                    <Typography fontWeight={800}>AI Insight</Typography>
                  </Stack>
                  <Typography mt={1} variant="body2">
                    {ticket.slaStatus === "Breached" 
                      ? "SLA Breached - Response overdue" 
                      : `Estimated resolution in ${ticket.remainingTimeHours} hrs`}
                  </Typography>
                </Card>

              </Stack>
            </Grid>
          </Grid>

        </Container>
      </Box>
    </DashboardLayout>
  );
};

/* ===================== SUB COMPONENTS ===================== */

const ResolutionRoadmap = ({ status }) => {
  const index = TICKET_STEPS.indexOf(status) >= 0 ? TICKET_STEPS.indexOf(status) : 0;

  return (
    <Stack direction="row" justifyContent="space-between">
      {TICKET_STEPS.map((s, i) => (
        <Stack key={s} alignItems="center">
          <Avatar
            sx={{
              bgcolor: i <= index ? THEME.success : "#e5e7eb",
              width: 32,
              height: 32
            }}
          >
            {i < index ? <CheckCircle fontSize="small" /> : i + 1}
          </Avatar>
          <Typography variant="caption">{s}</Typography>
        </Stack>
      ))}
    </Stack>
  );
};

const ChatBubble = ({ comment, isMe }) => (
  <Stack direction={isMe ? "row-reverse" : "row"} spacing={4}>
    <Avatar>{comment.author?.[0]}</Avatar>
    <Box>
      <Box
        sx={{
          p: 2,
          borderRadius: 3,
          bgcolor: isMe ? THEME.primary : "#e5e7eb",
          color: isMe ? "white" : "black"
        }}
      >
        {comment.message}
      </Box>
      <Typography variant="caption" color="text.secondary">
        {comment.author}
      </Typography>
    </Box>
  </Stack>
);

export default TicketDetails;