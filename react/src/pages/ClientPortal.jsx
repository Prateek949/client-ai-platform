import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Container, Box, Typography, Grid, Card, Stack,
  Chip, Button, LinearProgress, Avatar, Fade,
  CircularProgress, Divider, GlobalStyles
} from "@mui/material";
import { motion } from "framer-motion";
import {
  RocketLaunch as RequestIcon,
  SupportAgent as AgentIcon,
  CheckCircle as DoneIcon,
  Add as AddIcon,
  Search as SearchIcon,
  HelpOutline as HelpIcon,
  ChatBubbleOutline as ChatIcon,
  History as HistoryIcon
} from "@mui/icons-material";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, YAxis, XAxis, LineChart, Line } from "recharts";
import { getClientTickets } from "../services/api";
import { useAuth } from "../context/AuthContext";
import CreateTicketModal from "../components/CreateTicketModal";
import DashboardLayout from "../Template/DashBoardLayout";

const STATUS_COLORS = {
  New: "#f44336",
  "In Progress": "#ff9800",
  Resolved: "#4caf50"
};

/* ================= PROGRESS LOGIC  ================= */
const TICKET_STEPS = ["New", "Assigned", "In Progress", "Resolved"];

const calculateProgressValue = (status) => {
  const index = TICKET_STEPS.indexOf(status);
  if (index === -1) return 15; // Default fallback
  return Math.round((index / (TICKET_STEPS.length - 1)) * 100);
};

/* ======================================================== */

const ClientPortal = ({ toggleTheme }) => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const MotionCard = motion(Card);

  const fetchMyTickets = async () => {
    try {
      const res = await getClientTickets();
      setTickets(res.data || res);
    } catch (err) {
      console.error("Portal load failed", err);
    } finally {
      setLoading(false);
    }
  };
  const priorityData = [
    { name: "High", value: 8 },
    { name: "Medium", value: 14 },
    { name: "Low", value: 10 }
  ];
  useEffect(() => {
    fetchMyTickets();
  }, []);

  if (loading) {
    return (
      <Box sx={{ height: "80vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <CircularProgress sx={{ color: "#6366f1" }} />
      </Box>
    );
  }

  // Dynamic pie chart data based on ticket status
  const getPieData = () => {
    const neww = tickets.filter(t => t.status === "New").length;
    const inProgress = tickets.filter(t => t.status === "In Progress").length;
    const resolved = tickets.filter(t => t.status === "Resolved").length;
    return [
      { name: "New", value: neww },
      { name: "In Progress", value: inProgress },
      { name: "Resolved", value: resolved },
    ];
  };

  const pieData = getPieData();

  const getTicketTrendData = () => {
    const days = 7;
    const result = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);

      const dayLabel = date.toLocaleDateString("en-US", {
        weekday: "short"
      });

      const count = tickets.filter(ticket => {
        const created = new Date(ticket.createdAt);
        return created.toDateString() === date.toDateString();
      }).length;

      result.push({
        day: dayLabel,
        tickets: count
      });
    }

    return result;
  };

  return (
    <DashboardLayout toggleTheme={toggleTheme}>
      <GlobalStyles styles={{ body: { backgroundColor: "#f8fafc" } }} />

      <Fade in timeout={600}>
        <Container maxWidth="xl" sx={{ pb: 6 }}>

          {/* HEADER */}
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 6 }}>
            <Box>
              <Typography variant="h3" fontWeight={900} color="#0f172a">
                Welcome, {user?.name} 👋
              </Typography>
              <Typography color="text.secondary">
                Track, manage and resolve your support requests
              </Typography>
            </Box>

            <Stack direction="row" spacing={2}>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setIsModalOpen(true)}
                sx={{
                  borderRadius: 3,
                  px: 3,
                  fontWeight: 800,
                  py: 1,
                  height: "55px",
                  bgcolor: "#6366f1",
                  boxShadow: "0 12px 30px rgba(99,102,241,.35)",
                  "&:hover": { bgcolor: "#4f46e5" }
                }}
              >
                New Ticket
              </Button>
            </Stack>
          </Box>

          <Grid container spacing={5}>
            <Grid container spacing={5} sx={{ position: "relative", top: -20 }}>

              {/* DONUT CHART */}
              <Grid>
                <MotionCard
                  whileHover={{ y: -6, scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  sx={{
                    p: 4,
                    borderRadius: 5,
                    boxShadow: "0 20px 40px rgba(0,0,0,.06)",
                    border: "1px solid #e2e8f0",
                    height: "30vw",
                    width: "34vw"
                  }}
                >
                  <Typography fontWeight={900} mb={3}>
                    Ticket Status
                  </Typography>

                  <Box sx={{ height: 220, position: "relative" }}>
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie
                          data={pieData}
                          innerRadius={75}
                          outerRadius={95}
                          dataKey="value"
                          paddingAngle={3}
                          stroke="none"
                        >
                          {pieData.map((entry, index) => (
                            <Cell
                              key={index}
                              fill={STATUS_COLORS[entry.name]}
                            />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>

                    <Box
                      sx={{
                        position: "absolute",
                        inset: 0,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center"
                      }}
                    >
                      <Typography fontSize={28} fontWeight={900}>
                        {tickets.length}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Total Tickets
                      </Typography>
                    </Box>
                  </Box>

                  <Stack spacing={1.5} mt={3}>
                    {pieData.map(item => (
                      <Stack
                        key={item.name}
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Box
                            sx={{
                              width: 10,
                              height: 10,
                              borderRadius: "50%",
                              bgcolor: STATUS_COLORS[item.name]
                            }}
                          />
                          <Typography fontWeight={600}>
                            {item.name}
                          </Typography>
                        </Stack>
                        <Typography fontWeight={800}>
                          {item.value}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>
                </MotionCard>
              </Grid>

              {/* LINE CHART */}
              <Grid >
                <MotionCard
                  whileHover={{ y: -6, scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  sx={{
                    p: 4,
                    borderRadius: 5,
                    width: "46vw",
                    height: "30vw"
                  }}
                >
                  <Typography fontWeight={900} mb={3}>
                    Ticket Volume Trend (Last 7 Days)
                  </Typography>

                  <ResponsiveContainer height={260}>
                    <LineChart data={getTicketTrendData()}>
                      <XAxis dataKey="day" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="tickets"
                        stroke="#6366f1"
                        strokeWidth={3}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </MotionCard>
              </Grid>
            </Grid>

            <Grid width={"100vw"}>
              <Card sx={{
                borderRadius: 5,
                p: 4,
                background: "linear-gradient(135deg,#eef2ff,#f8fafc)",
                border: "1px solid #e2e8f0"
              }}>
                <Stack direction="row" justifyContent="space-between" mb={3}>
                  <Typography variant="h6" fontWeight={900}>
                    Active Requests
                  </Typography>
                  <Chip label={`${tickets.length} Total`} sx={{ bgcolor: "#e0e7ff", color: "#3730a3", fontWeight: 800 }} />
                </Stack>

                <Stack spacing={3}>
                  {tickets.length === 0 ? (
                    <Box sx={{ textAlign: "center", py: 8 }}>
                      <Typography fontWeight={800} color="text.secondary">
                        No active tickets yet
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Create a ticket to get started
                      </Typography>
                    </Box>
                  ) : (
                    tickets.map(ticket => (
                      <PremiumTrackerCard key={ticket._id} ticket={ticket} />
                    ))
                  )}
                </Stack>
              </Card>
            </Grid>
          </Grid>

          <CreateTicketModal
            open={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onTicketCreated={fetchMyTickets}
          />
        </Container>
      </Fade>
    </DashboardLayout>
  );
};

/* ================= SUB COMPONENTS ================= */

const PremiumTrackerCard = ({ ticket }) => {
  const navigate = useNavigate();

  // CALCULATE PROGRESS BASED ON PREVIOUS LOGIC
  const progressValue = ticket.progress ?? calculateProgressValue(ticket.status);
  const getStepColor = (v) => progressValue >= v ? "#6366f1" : "#e2e8f0";

  return (
    <Card sx={{
      borderRadius: 5,
      transition: "0.3s",
      "&:hover": { transform: "translateY(-6px)", boxShadow: "0 25px 60px rgba(0,0,0,.08)" }
    }}>
      <Box sx={{ p: 3 }}>
        <Stack direction="row" justifyContent="space-between" mb={2}>
          <Stack direction="row" spacing={2}>
            <Avatar sx={{ bgcolor: "#eef2ff", color: "#6366f1" }}>
              <HistoryIcon />
            </Avatar>
            <Box>
              <Typography variant="caption" fontWeight={700}>
                #{ticket._id.slice(-6).toUpperCase()}
              </Typography>
              <Typography fontWeight={800}>{ticket.title}</Typography>
            </Box>
          </Stack>

          <Chip
            label={ticket.status}
            sx={{
              fontWeight: 800,
              bgcolor: ticket.status === "Resolved" ? "#dcfce7" : "#dbeafe",
              color: ticket.status === "Resolved" ? "#15803d" : "#1e40af"
            }}
          />
        </Stack>

        <Grid container justifyContent="space-between">
          <TrackerIcon icon={<RequestIcon />} label="Sent" color={getStepColor(10)} />
          <TrackerIcon icon={<AgentIcon />} label="Fixing" color={getStepColor(60)} />
          <TrackerIcon icon={<DoneIcon />} label="Done" color={getStepColor(100)} />
        </Grid>

        <LinearProgress
          value={progressValue}
          variant="determinate"
          sx={{
            mt: 2,
            height: 6,
            borderRadius: 4,
            bgcolor: "#e2e8f0",
            "& .MuiLinearProgress-bar": { bgcolor: "#6366f1" }
          }}
        />
        {/* ADDED PERCENTAGE LABEL */}
        <Typography variant="caption" display="block" textAlign="right" sx={{ mt: 0.5, fontWeight: 700, color: "#64748b" }}>
          {progressValue}% Complete
        </Typography>
      </Box>

      <Box sx={{ px: 3, py: 1.5, bgcolor: "#f8fafc", display: "flex", justifyContent: "space-between" }}>
        <Typography variant="caption">
          Agent: <b>{ticket.assignedTo || "AI Triage"}</b>
        </Typography>
        <Button size="small" onClick={() => navigate(`/portal/ticket/${ticket._id}`)}>View</Button>
      </Box>
    </Card>
  );
};

const TrackerIcon = ({ icon, label, color }) => (
  <Stack alignItems="center">
    <Box sx={{ color }}>{icon}</Box>
    <Typography variant="caption" fontWeight={700}>{label}</Typography>
  </Stack>
);

const QuickHelpLink = ({ text }) => (
  <Typography sx={{ cursor: "pointer", "&:hover": { color: "#6366f1" } }}>
    • {text}
  </Typography>
);

export default ClientPortal;