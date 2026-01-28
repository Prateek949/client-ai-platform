import {
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Box,
  Divider
} from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import DashboardIcon from "@mui/icons-material/Dashboard";
import ConfirmationNumberIcon from "@mui/icons-material/ConfirmationNumber";
import AnalyticsIcon from "@mui/icons-material/Analytics";
import LogoutIcon from "@mui/icons-material/Logout";

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const menuItems = [
    { text: "Dashboard", icon: <DashboardIcon />, path: "/", roles: ["Admin", "Team Leader", "Employee"] },
    { text: "Analytics", icon: <AnalyticsIcon />, path: "/analytics", roles: ["Admin", "Team Leader"] },
    { text: "Tickets", icon: <ConfirmationNumberIcon />, path: "/tickets", roles: ["Admin", "Team Leader", "Employee", "Client"] },
  ];

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: 260,
        [`& .MuiDrawer-paper`]: {
          width: 260,
          backgroundColor: '#1E293B',
          color: '#F8FAFC',
          borderRight: 'none',
          display: 'flex',
          flexDirection: 'column'
        }
      }}
    >
      <Box sx={{ flexGrow: 1 }}>
        <Toolbar sx={{ mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 800, color: '#6366F1' }}>
            SUPPORT.AI
          </Typography>
        </Toolbar>

        <List sx={{ px: 2 }}>
          {menuItems.map((item) => (
            // 🛡️ ROLE FILTER: Only show if user's role is allowed for this item
            user && item.roles.includes(user.role) && (
              <ListItem
                button
                key={item.text}
                onClick={() => navigate(item.path)}
                sx={{
                  borderRadius: 2,
                  mb: 1,
                  '&:hover': { backgroundColor: 'rgba(99, 102, 241, 0.1)' },
                  backgroundColor: location.pathname === item.path ? 'rgba(99, 102, 241, 0.2)' : 'transparent'
                }}
              >
                <ListItemIcon sx={{ color: location.pathname === item.path ? '#6366F1' : '#94A3B8' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText primary={item.text} sx={{ '& span': { fontWeight: 500 } }} />
              </ListItem>
            )
          ))}
        </List>
      </Box>

      {/* 🚪 LOGOUT SECTION AT BOTTOM */}
      <Box sx={{ p: 2 }}>
        <Divider sx={{ bgcolor: 'rgba(255,255,255,0.1)', mb: 2 }} />
        <ListItem
          button
          onClick={logout}
          sx={{
            borderRadius: 2,
            color: '#FDA4AF',
            '&:hover': { backgroundColor: 'rgba(244, 63, 94, 0.1)' }
          }}
        >
          <ListItemIcon sx={{ color: '#F43F5E' }}><LogoutIcon /></ListItemIcon>
          <ListItemText primary="Logout" />
        </ListItem>
      </Box>
    </Drawer>
  );
};

export default Sidebar;