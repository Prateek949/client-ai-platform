import React, { useState, useEffect, useCallback } from "react";
import { 
  Container, Box, Typography, ToggleButton, ToggleButtonGroup, 
  Grid, Button, Stack, Fade, Paper, Divider, 
  GlobalStyles
} from "@mui/material"; 
import ViewKanbanIcon from "@mui/icons-material/ViewKanban";
import ViewListIcon from "@mui/icons-material/ViewList";
import AddIcon from "@mui/icons-material/Add";

import DashboardLayout from "../Template/DashBoardLayout";
import TicketCard from "../components/TicketCard"; 
import FilterBar from "../components/FilterBar"; 
import CreateTicketModal from "../components/CreateTicketModal";
import TicketDrawer from "../components/TicketDrawer"; // ✅ Added Drawer
import { getAllTickets, bulkUpdateTickets, updateTicketStatus, assignAgent, addComment } from "../services/api"; 

const TicketsPage = ({ toggleTheme }) => {
  const [view, setView] = useState("kanban");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null); // ✅ Added for Drawer
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);

  const [filters, setFilters] = useState({
    status: "All",
    priority: "All",
    sentiment: "All",
    search: "",
  });

  const fetchFilteredTickets = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.status !== "All") params.status = filters.status;
      if (filters.priority !== "All") params.priority = filters.priority;
      if (filters.sentiment !== "All") params.sentiment = filters.sentiment;
      if (filters.search) params.search = filters.search;

      const res = await getAllTickets(params);
      // Handle axios response structure correctly
      setTickets(res.data || res);
    } catch (err) {
      console.error("Filter Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchFilteredTickets();
    }, 400);
    return () => clearTimeout(timer);
  }, [fetchFilteredTickets]);

  const handleViewChange = (event, nextView) => {
    if (nextView !== null) setView(nextView);
  };

  const handleSelect = (id) => {
    const ticketId = id.toString(); 
    setSelectedIds(prev => 
      prev.includes(ticketId) ? prev.filter(item => item !== ticketId) : [...prev, ticketId]
    );
  };

  const clearSelection = () => setSelectedIds([]);

  // ✅ Updated Bulk Update Logic
  const handleBulkUpdate = async (status) => {
    try {
      const res = await bulkUpdateTickets({ ids: selectedIds, updates: { status } });
      if (res.success) {
        fetchFilteredTickets(); // Refresh the list immediately
        clearSelection(); // Hide the bar
      }
    } catch (err) {
      console.error("Bulk update failed", err);
      alert("Error: Bulk update failed. Check backend route.");
    }
  };

  const sortedTickets = [...tickets].sort((a, b) => {
    if (a.sentiment === "Negative" && b.sentiment !== "Negative") return -1;
    return 0;
  });

  return (
    <DashboardLayout toggleTheme={toggleTheme}>
      <GlobalStyles styles={{body:{ margin: 0, padding: 0, overflow: 'hidden' }, html: { margin: 0, padding: 0 } }} />
      <Fade in={true} timeout={500}>
        <Container maxWidth={false} sx={{ py: 1, px: { md: 4 } }}>
          
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 4 }}>
            <Box>
              <Typography variant="h4" fontWeight={800} sx={{ color: "#1e293b", letterSpacing: '-1px' }}>
                Ticket Center
              </Typography>
            </Box>

            <Stack direction="row" spacing={2}>
              <ToggleButtonGroup value={view} exclusive onChange={handleViewChange} size="small" sx={{ bgcolor: 'white' }}>
                <ToggleButton value="kanban"><ViewKanbanIcon fontSize="small" /></ToggleButton>
                <ToggleButton value="list"><ViewListIcon fontSize="small" /></ToggleButton>
              </ToggleButtonGroup>

              <Button 
                variant="contained" 
                startIcon={<AddIcon />} 
                onClick={() => setIsModalOpen(true)}
                sx={{ bgcolor: '#6366f1', borderRadius: 2, textTransform: 'none', fontWeight: 700, px: 3 }} 
              >
                New Ticket
              </Button>
            </Stack>
          </Stack>

          <FilterBar filters={filters} setFilters={setFilters} />
          
          {view === "kanban" ? (
            <KanbanBoard 
                tickets={tickets} 
                onSelect={handleSelect} 
                selectedIds={selectedIds} 
                onClickCard={(t) => setSelectedTicket(t)} // ✅ Pass click handler
            />
          ) : (
            <Stack spacing={2} sx={{ maxWidth: 1000, mx: 'auto' }}>
              {sortedTickets.map(ticket => (
                <TicketCard 
                    key={ticket._id} 
                    ticket={ticket} 
                    selected={selectedIds.includes(ticket._id.toString())} 
                    onSelect={handleSelect}
                    onClick={() => setSelectedTicket(ticket)} // ✅ Added Click Handler
                />
              ))}
            </Stack>
          )}

          <CreateTicketModal
            open={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onTicketCreated={fetchFilteredTickets} 
          />

          {/* --- FLOATING BULK BAR --- */}  
          <Fade in={selectedIds.length > 0}>
            <Paper 
              elevation={10} 
              sx={{ 
                position: 'fixed', bottom: 40, left: '55%', transform: 'translateX(-50%)',
                width: 'fit-content', px: 4, py: 2, borderRadius: 10,
                bgcolor: '#1e293b', color: 'white', zIndex: 4000, 
                display: 'flex', alignItems: 'center', gap: 3
              }}
            >
              <Typography variant="body2" fontWeight={700}>
                {selectedIds.length} Selected
              </Typography>
              
              <Divider orientation="vertical" flexItem sx={{ bgcolor: '#475569' }} />

              <Stack direction="row" spacing={1}>
                <Button size="small" variant="contained" color="success" onClick={() => handleBulkUpdate("Resolved")} sx={{ borderRadius: 5 }}>
                  Mark Resolved
                </Button>
                <Button size="small" variant="contained" sx={{ bgcolor: '#6366f1',borderRadius: 5 }} onClick={() => handleBulkUpdate("In Progress")} >
                  Start Work
                </Button>
                <Button size="small" sx={{ color: '#94a3b8' }} onClick={clearSelection}>
                  Cancel
                </Button>
              </Stack>
            </Paper>
          </Fade>

          {/* ✅ Added Individual Ticket Drawer */}
          {selectedTicket && (
            <TicketDrawer 
                ticket={selectedTicket} 
                onClose={() => setSelectedTicket(null)} 
                onStatusChange={async (id, s) => { await updateTicketStatus(id, s); fetchFilteredTickets(); }}
                onAssignAgent={async (id, a) => { await assignAgent(id, a); fetchFilteredTickets(); }}
                onAddComment={async (id, c) => { await addComment(id, c); fetchFilteredTickets(); }}
            />
          )}

        </Container>
      </Fade>
    </DashboardLayout>
  );
};

// --- KANBAN COMPONENT (Fixed Click Mapping) ---
const KanbanBoard = ({ tickets, onSelect, selectedIds, onClickCard }) => {
  const columns = ["New", "In Progress", "Resolved", "Closed"];

  return (

    <Grid container spacing={2}>
      {columns.map(col => (
        <Grid item xs={12} md={3} key={col}>
          <Box sx={{ 
            bgcolor: "#f8fafc", borderRadius: 4, p: 2, minHeight: 'auto', border: '1px solid #e2e8f0'
          }}>
            <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 800, color: "#475569", px: 1, textTransform: 'uppercase' }}>
              {col} • {tickets.filter(t => t.status === col).length}
            </Typography>
            
            <Stack spacing={2}>
              {tickets.filter(t => t.status === col).map(ticket => (
                <TicketCard 
                    key={ticket._id} 
                    ticket={ticket} 
                    selected={selectedIds.includes(ticket._id.toString())} 
                    onSelect={onSelect}
                    onClick={() => onClickCard(ticket)} 
                />
              ))}
            </Stack>
          </Box>
        </Grid>
      ))}
    </Grid>
  );
};

export default TicketsPage;