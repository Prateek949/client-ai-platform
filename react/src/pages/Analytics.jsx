import React, { useEffect, useState, useMemo } from "react";
import { 
  Container, Grid, Card, Typography, Box, Divider, 
  Avatar, Stack, CircularProgress, Fade 
} from "@mui/material";
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, CartesianGrid 
} from "recharts";

import ConfirmationNumberIcon from "@mui/icons-material/ConfirmationNumber";
import TimerIcon from "@mui/icons-material/Timer";
import PsychologyIcon from "@mui/icons-material/Psychology";

import { getAnalytics } from "../services/api";
import DashboardLayout from "../Template/DashBoardLayout";

const COLORS = {
  primary: "#6366f1",
  success: "#10b981",
  warning: "#f59e0b",
  danger: "#ef4444",
  text: "#64748b"
};

const AnalyticsDashboard = ({ toggleTheme }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const res = await getAnalytics();
      setData(res);
    } catch (err) {
      console.error("Analytics load failed", err);
    } finally {
      setLoading(false);
    }
  };

  const processedData = useMemo(() => {
    if (!data) return null;

    const sla = [
      { name: "On Track", value: data.slaStats?.onTrack || 0, color: COLORS.success },
      { name: "At Risk", value: data.slaStats?.atRisk || 0, color: COLORS.warning },
      { name: "Breached", value: data.slaStats?.breached || 0, color: COLORS.danger },
    ].filter(d => d.value > 0);

    const status = Object.entries(data.statusStats || {}).map(([name, value]) => ({ name, value }));

    const agents = Object.entries(data.agentStats || {}).map(([name, tickets]) => ({ name, tickets }))
      .sort((a, b) => b.tickets - a.tickets);

    const health = data.totalTickets > 0 
      ? ((data.slaStats?.onTrack / data.totalTickets) * 100).toFixed(0) 
      : 0;

    return {
      sla: sla.length > 0 ? sla : [{ name: "No Data", value: 1, color: "#e2e8f0" }],
      status,
      agents,
      health: `${health}%`
    };
  }, [data]);

  if (loading) return (
    <Box sx={{ display: "flex", justifyContent: "center", alignItems: 'center', height: '80vh' }}>
      <CircularProgress size={50} thickness={4} sx={{ color: '#6366f1' }} />
    </Box>
  );

  return (
    <DashboardLayout toggleTheme={toggleTheme}>
      <Fade in={!loading} timeout={800}>
        {/* Container maxWidth="false" ensures full width without breaking alignment */}
        <Container maxWidth={false} sx={{ py: 2, px: { md: 6 }, bgcolor: "#f8fafc" }}>
{/*           
          <Box sx={{ mb: 2 }}>
            <Typography variant="h4" fontWeight={800} sx={{ color: "#1e293b", letterSpacing: "-1px" }}>
              Operations Insights
            </Typography>
          </Box> */}

          {/* 1. KPI CARDS */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} md={4}>
              <KPICard title="Total Volume" value={data.totalTickets} icon={<ConfirmationNumberIcon />} color={COLORS.primary} />
            </Grid>
            <Grid item xs={12} md={4}>
              <KPICard title="Avg Resolution" value={`${data.avgResolutionTime}h`} icon={<TimerIcon />} color="#8b5cf6" />
            </Grid>
            <Grid item xs={12} md={4}>
              <KPICard title="SLA Health Score" value={processedData.health} icon={<PsychologyIcon />} color={COLORS.warning} />
            </Grid>
          </Grid>

          <Grid container spacing={3}>
            {/* 2. SLA DONUT */}
            <Grid item xs={12} lg={5}>
              <ChartWrapper title="SLA Compliance Distribution">
                <Box sx={{ height: 320 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie data={processedData.sla} innerRadius={80} outerRadius={105} paddingAngle={5} dataKey="value">
                        {processedData.sla.map((entry, index) => (
                          <Cell key={index} fill={entry.color} stroke="none" />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
              </ChartWrapper>
            </Grid>

            {/* 3. STATUS BAR CHART */}
            <Grid item xs={12} lg={7} width={400}>
              <ChartWrapper title="Ticket Lifecycle Status">
                <Box sx={{ height: 320 }}>
                  <ResponsiveContainer>
                    <BarChart data={processedData.status}>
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

            {/* 4. AGENT WORKLOAD */}
            <Grid item xs={12} >
              <ChartWrapper title="Agent Workload Overview">
                 <Box sx={{ height: 280 }}>
                  <ResponsiveContainer>
                    <BarChart data={processedData.agents} layout="vertical" margin={{ left: 50, right: 50 }}>
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={120} tick={{ fontWeight: 600 }} />
                      <Tooltip cursor={{fill: 'transparent'}} />
                      <Bar dataKey="tickets" fill="#ec4899" radius={[0, 6, 6, 0]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </ChartWrapper>
            </Grid>
          </Grid>
        </Container>
      </Fade>
    </DashboardLayout>
  );
};

const KPICard = ({ title, value, icon, color }) => (
  <Card sx={{ p: 3, borderRadius: 4, boxShadow: "0 2px 10px rgba(0,0,0,0.02)", border: "1px solid #f1f5f9" }}>
    <Stack direction="row" spacing={2} alignItems="center">
      <Avatar sx={{ bgcolor: `${color}15`, color: color, width: 52, height: 52 }}>{icon}</Avatar>
      <Box>
        <Typography variant="caption" sx={{ color: COLORS.text, fontWeight: 700, textTransform: "uppercase" }}>{title}</Typography>
        <Typography variant="h4" sx={{ fontWeight: 800, color: "#1e293b" }}>{value}</Typography>
      </Box>
    </Stack>
  </Card>
);

const ChartWrapper = ({ title, children }) => (
  <Card sx={{ p: 4, borderRadius: 5, boxShadow: "0 10px 30px rgba(0,0,0,0.03)", border: "1px solid #e3e3e9ff", height: '100%' }}>
    <Typography variant="h6" sx={{ fontWeight: 700, mb: 4, color: "#334155", display: 'flex', alignItems: 'center', gap: 1 }}>
      <Box sx={{ width: 4, height: 18, bgcolor: COLORS.primary, borderRadius: 2 }} />
      {title}
    </Typography>
    {children}
  </Card>
);

export default AnalyticsDashboard;