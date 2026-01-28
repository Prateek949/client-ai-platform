import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  Container, Typography, TextField, Card, CardContent, Grid, GlobalStyles,
  Select, MenuItem, Box, CircularProgress, Stack, Avatar, Button,
  Fade, InputAdornment, Divider
} from "@mui/material";
import { useNavigate } from "react-router-dom";

// Charts
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, CartesianGrid 
} from "recharts";

// Icons
import ConfirmationNumberIcon from "@mui/icons-material/ConfirmationNumber";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningIcon from "@mui/icons-material/Warning";
import ErrorIcon from "@mui/icons-material/Error";
import SearchIcon from "@mui/icons-material/Search";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import PsychologyIcon from "@mui/icons-material/Psychology";

// Components & Services
import DashboardLayout from "../Template/DashBoardLayout";
import TicketDrawer from "../components/TicketDrawer";
import AIInsights from "../components/AIInsights";
import { getAllTickets, updateTicketStatus, assignAgent, addComment } from "../services/api";

const COLORS = {
  primary: "#6366f1",
  success: "#10b981",
  warning: "#f59e0b",
  danger: "#ef4444",
  text: "#64748b",
  bg: "#f8fafc"
};

const Dashboard = ({ toggleTheme }) => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    try {
      const response = await getAllTickets();
      setTickets(response.data || response);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, [fetchData]);

  // INTEGRATED ANALYTICS LOGIC (From AnalyticsDashboard)
  const analyticsData = useMemo(() => {
  // 1. Initial counts
  const counts = tickets.reduce((acc, ticket) => {
    // Count SLA Statuses
    if (ticket.slaStatus === "On Track") acc.onTrack++;
    else if (ticket.slaStatus === "At Risk") acc.atRisk++;
    else if (ticket.slaStatus === "Breached") acc.breached++;

    // Count Workflow Statuses (New, In Progress, etc.)
    acc.statusMap[ticket.status] = (acc.statusMap[ticket.status] || 0) + 1;
    
    return acc;
  }, { onTrack: 0, atRisk: 0, breached: 0, statusMap: {} });

  // 2. Prepare Pie Chart Data (SLA)
  const sla = [
    { name: "On Track", value: counts.onTrack, color: COLORS.success },
    { name: "At Risk", value: counts.atRisk, color: COLORS.warning },
    { name: "Breached", value: counts.breached, color: COLORS.danger },
  ].filter(d => d.value > 0);

  // 3. Prepare Bar Chart Data (Status)
  const status = Object.entries(counts.statusMap).map(([name, value]) => ({ 
    name, 
    value 
  }));

  // 4. Calculate Health Percentage
  const health = tickets.length > 0 
    ? ((counts.onTrack / tickets.length) * 100).toFixed(0) 
    : 0;

  // 5. Return Unified Object
  return {
    // Data for Charts
    sla: sla.length > 0 ? sla : [{ name: "No Data", value: 1, color: "#e2e8f0" }],
    status,
    
    // Data for Stat Cards
    total: tickets.length,
    onTrack: counts.onTrack,
    atRisk: counts.atRisk,
    breached: counts.breached,
    health: `${health}%`,

    // ✅ CRITICAL FIX: Add 'slaStats' sub-object so AIInsights component works
    slaStats: {
      onTrack: counts.onTrack,
      atRisk: counts.atRisk,
      breached: counts.breached
    },
    
    // Fallback for AIInsights
    avgResolutionTime: 0 
  };
}, [tickets]);

  // 🔍 Queue Filtering Logic
  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      const matchStatus = filter === "All" || t.slaStatus === filter;
      const matchSearch = t.title.toLowerCase().includes(search.toLowerCase());
      return matchStatus && matchSearch;
    });
  }, [tickets, filter, search]);

  if (loading) return (
    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
      <CircularProgress size={45} thickness={4} sx={{ color: '#6366f1' }} />
    </Box>
  );

  return (
    <DashboardLayout toggleTheme={toggleTheme}>
      <GlobalStyles styles={{ body: { margin: 0, padding: 0 }, html: { margin: 0, padding: 0 } }} />
      
      <Fade in={!loading} timeout={800}>
        <Container maxWidth={false} sx={{bgcolor: "#F8FAFC", minHeight: '100vh' }}>
          {/* <AIInsights data={analyticsData} />  */}
          {/* 1. HEADER SECTION */}
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 4 }}>
            <Box>
              <Typography variant="h4" fontWeight={900} sx={{ color: "#28313fff", letterSpacing: '-1.5px' }}>
                Dashboard
              </Typography>
              <Typography variant="body2" sx={{ color: COLORS.text }}>
                Real-time operational health and AI triage.
              </Typography>
            </Box>
            
            {/* <Stack direction="row" spacing={2}>
              <TextField
                placeholder="Search..."
                size="small"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{ startAdornment: <SearchIcon sx={{ color: '#94A3B8', fontSize: 20, mr: 1 }} /> }}
                sx={{ bgcolor: 'white', borderRadius: 2, width: 250 }}
              />
              <Select value={filter} size="small" onChange={(e) => setFilter(e.target.value)} sx={{ bgcolor: 'white', borderRadius: 2, minWidth: 150 }}>
                <MenuItem value="All">All Items</MenuItem>
                <MenuItem value="On Track">On Track</MenuItem>
                <MenuItem value="At Risk">At Risk</MenuItem>
                <MenuItem value="Breached">Breached</MenuItem>
              </Select>
            </Stack> */}
          </Stack>
               
          {/* 2. KPI ROW (Big Stat Cards) */}
          <Grid container spacing={5} sx={{ mb: 4}}>
            <BigStatCard title="Total Tickets" value={analyticsData.total} color="#6366F1" icon={<ConfirmationNumberIcon />} />
            <BigStatCard title="On Track" value={analyticsData.onTrack} color="#10B981" icon={<CheckCircleIcon />} />
            <BigStatCard title="At Risk" value={analyticsData.atRisk} color="#F59E0B" icon={<WarningIcon />} />
            <BigStatCard title="Breached" value={analyticsData.breached} color="#EF4444" icon={<ErrorIcon />} />
          </Grid>
               <AIInsights data={analyticsData} /> 
          {/* 3. CHART ROW (Merged from Analytics Page) */}
          <Grid container spacing={5} sx={{ mb: 7 }}>
            <Grid item xs={12} lg={5}>
              <ChartWrapper title="SLA Compliance Distribution">
                <Box sx={{ height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={analyticsData.sla} innerRadius={80} outerRadius={105} paddingAngle={5} dataKey="value">
                        {analyticsData.sla.map((entry, index) => <Cell key={index} fill={entry.color} stroke="none" />)}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
              </ChartWrapper>
            </Grid>

            <Grid item xs={12} lg={7}>
              <ChartWrapper title="Workflow Lifecycle Status">
                <Box sx={{ height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analyticsData.status} margin={{ top: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} interval={0} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                      <Tooltip cursor={{fill: '#f1f5f9'}} />
                      <Bar dataKey="value" fill={COLORS.primary} radius={[6, 6, 0, 0]} barSize={45} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </ChartWrapper>
            </Grid>
          </Grid>

          {/* 4. TICKET QUEUE (Centered width)
          <Box sx={{ maxWidth: '1000px', mb: 6 }}>
            <Typography variant="h6" fontWeight={800} sx={{ mb: 3, color: "#334155" }}>
              Active Queue ({filteredTickets.length})
            </Typography>

            <Stack spacing={2}>
              {filteredTickets.length === 0 ? (
                <Box sx={{ textAlign: "center", py: 10, bgcolor: 'white', borderRadius: 4, border: '2px dashed #E2E8F0' }}>
                  <Typography variant="body1" sx={{ color: "#94A3B8" }}>No tickets found matching current view.</Typography>
                </Box>
              ) : (
                filteredTickets.map((ticket) => (
                  <TicketCard key={ticket._id} ticket={ticket} onClick={() => setSelectedTicket(ticket)} onSelect={() => {}} />
                ))
              )}
            </Stack>
          </Box> */}

          {/* 5. AI ALERT AT THE BOTTOM (Per your request) */}
          {analyticsData.breached > 0 && (
            <Card sx={{ 
              maxWidth: '1000px', bgcolor: '#FEF2F2', border: '1px solid #FEE2E2', 
              borderRadius: 4, boxShadow: '0 4px 12px rgba(239, 68, 68, 0.05)', mt: 5, mb: 4
            }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 3 }}>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar sx={{ bgcolor: '#EF4444', width: 44, height: 44 }}>
                    <AutoAwesomeIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle1" fontWeight={800} color="#991B1B">System Breach Detected</Typography>
                    <Typography variant="body2" color="#B91C1C">
                      {analyticsData.breached} tickets require immediate attention to restore SLA health.
                    </Typography>
                  </Box>
                </Stack>
                <Button 
                  variant="contained" color="error" disableElevation 
                  endIcon={<ArrowForwardIcon />} onClick={() => navigate('/tickets')}
                  sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700 }}
                >
                  Resolve Issues
                </Button>
              </CardContent>
            </Card>
          )}

          {selectedTicket && (
            <TicketDrawer
              ticket={selectedTicket}
              onClose={() => setSelectedTicket(null)}
              onStatusChange={async (id, s) => { await updateTicketStatus(id, s); fetchData(); }}
              onAssignAgent={async (id, a) => { await assignAgent(id, a); fetchData(); }}
              onAddComment={async (id, c) => { await addComment(id, c); fetchData(); }}
            />
          )}
        </Container>
      </Fade>
    </DashboardLayout>
  );
};

/**
 * 🔹 REUSABLE COMPONENTS
 */
const BigStatCard = ({ title, value, icon, color }) => (
  <Grid item xs={12} sm={6} md={3}>
    <Card elevation={0} sx={{ 
      p: 1, borderRadius: 4, border: "1px solid #E2E8F0", bgcolor: "white",width:'100%',height:'100%',
      transition: 'all 0.3s ease', borderTop: `4px solid ${color}`,
      boxShadow: "0 4px 20px rgba(0,0,0,0.02)",
      '&:hover': { transform: 'translateY(-5px)', boxShadow: "0 12px 30px rgba(0,0,0,0.06)" }
    }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
        <Box>
          <Typography variant="caption" sx={{ color: "#272323ff", fontWeight: 900, textTransform: 'uppercase', letterSpacing: 1 ,mr:1}}>{title}</Typography>
          <Typography variant="h3" sx={{ fontWeight: 600, color: "#1E293B", mt: 1 }}>{value}</Typography>
        </Box>
        <Avatar sx={{ bgcolor: `${color}15`, color: color, width: 95, height: 55, borderRadius: '12px',mb:3 }}>
          {React.cloneElement(icon, { sx: { fontSize: 50} })}
        </Avatar>
      </Stack>
    </Card>
  </Grid>
);

const ChartWrapper = ({ title, children }) => (
  <Card sx={{ 
    p: 3, borderRadius: 5, boxShadow: "0 10px 30px rgba(0,0,0,0.03)", 
    border: "1px solid #e3e3e9ff", height: '30vw',width:'31vw' 
  }}>
    <Typography variant="h6" sx={{ fontWeight: 700, mb: 4, color: "#334155", display: 'flex', alignItems: 'center', gap: 1 }}>
      <Box sx={{ width: 4, height: 18, bgcolor: COLORS.primary, borderRadius: 2 }} />
      {title}
    </Typography>
    {children}
  </Card>
);

export default Dashboard;