import React, { useState, useEffect } from "react";
import { 
  AppBar, Toolbar, Typography, Box, Avatar, IconButton, 
  Badge, Menu, MenuItem, ListItemText, Divider, Stack, Chip 
} from "@mui/material";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import NotificationsIcon from "@mui/icons-material/Notifications";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome"; 
import LogoutIcon from "@mui/icons-material/Logout";
import PersonIcon from "@mui/icons-material/Person";

import { fetchNotifications, markNotificationRead } from "../services/api";
import { useAuth } from "../context/AuthContext";

const Header = ({ toggleTheme }) => {
  const { user, logout } = useAuth(); // Get user and logout from context
  const [anchorEl, setAnchorEl] = useState(null);
  const [profileEl, setProfileEl] = useState(null); // Menu for profile
  const [notifications, setNotifications] = useState([]);

  const isClient= user?.role === "Client";


  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadNotifications = async () => {
    try {
      const data = await fetchNotifications();
      setNotifications(Array.isArray(data) ? data : data.data || []);
    } catch (err) { console.error(err); }
  };

  const handleOpenNotifications = (event) => setAnchorEl(event.currentTarget);
  const handleCloseNotifications = () => setAnchorEl(null);
  
  const handleOpenProfile = (event) => setProfileEl(event.currentTarget);
  const handleCloseProfile = () => setProfileEl(null);

  const handleMarkRead = async (id) => {
    await markNotificationRead(id);
    loadNotifications();
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <AppBar position="sticky" // 'sticky' is easier to manage than 'fixed' for layouts
    elevation={0}
    sx={{ 
      width: "100%", 
      bgcolor: "white", 
      borderBottom: "1px solid #e2e8f0" 
    }}>
      <Toolbar sx={{ justifyContent: "space-between" }}>
        <Typography variant="h6" sx={{ fontWeight: 800, color: "#1e293b", letterSpacing: '-0.5px' }}>
          AI Client Support Platform
        </Typography>
        
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          
          {/*  NOTIFICATION BELL */}
          <IconButton onClick={handleOpenNotifications} sx={{ color: "#64748b" }}>
            <Badge badgeContent={unreadCount} color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>

          {/* THEME TOGGLE
          <IconButton onClick={toggleTheme} sx={{ color: "#64748b" }}>
            <Brightness4Icon />
          </IconButton> */}

          <Divider orientation="vertical" flexItem sx={{ mx: 1, height: 24, alignSelf: 'center' }} />

          {/* 👤 DYNAMIC PROFILE SECTION */}
          <Stack 
            direction="row" 
            spacing={1.5} 
            alignItems="center" 
            onClick={handleOpenProfile} 
            sx={{ cursor: 'pointer', p: 0.5, borderRadius: 2, '&:hover': { bgcolor: '#f1f5f9' } }}
          >
            <Box sx={{ textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#1e293b" }}>
                {user?.name || "User"}
              </Typography>
              <Chip label={user?.role} size="small" sx={{ height: 18, fontSize: '0.65rem', fontWeight: 800, bgcolor: '#eef2ff', color: '#6366f1' }} />
            </Box>
            <Avatar sx={{ width: 35, height: 35, bgcolor: "#6366f1", fontWeight: 'bold' }}>
              {user?.name ? user.name[0].toUpperCase() : "U"}
            </Avatar>
          </Stack>
        </Box>

        {/* --- PROFILE MENU --- */}
        <Menu anchorEl={profileEl} open={Boolean(profileEl)} onClose={handleCloseProfile} PaperProps={{ sx: { width: 200, mt: 1.5, borderRadius: 3 } }}>
          <MenuItem onClick={handleCloseProfile}><PersonIcon sx={{ mr: 1, fontSize: 20 }} /> Profile</MenuItem>
          <Divider />
          <MenuItem onClick={logout} sx={{ color: '#ef4444' }}><LogoutIcon sx={{ mr: 1, fontSize: 20 }} /> Logout</MenuItem>
        </Menu>

        {/* --- NOTIFICATION MENU (Keeping your previous logic) --- */}
        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleCloseNotifications} PaperProps={{ sx: { width: 350, mt: 1.5, borderRadius: 3 } }}>
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="subtitle1" fontWeight={800}>Notifications</Typography>
            </Box>
            <Divider />
            {notifications.length > 0 ? (
                notifications.map((n) => (
                    <MenuItem key={n._id} onClick={() => handleMarkRead(n._id)} sx={{ bgcolor: n.isRead ? 'transparent' : 'rgba(99, 102, 241, 0.04)' }}>
                         <Stack direction="row" spacing={2} alignItems="flex-start">
                            <AutoAwesomeIcon sx={{ fontSize: 18, color: '#6366f1', mt: 0.5 }} />
                            <ListItemText primary={n.message} secondary={new Date(n.createdAt).toLocaleTimeString()} />
                         </Stack>
                    </MenuItem>
                ))
            ) : (
                <Box sx={{ p: 4, textAlign: 'center' }}><Typography variant="body2" color="text.secondary">All clear!</Typography></Box>
            )}
        </Menu> 

      </Toolbar>
    </AppBar>
  );
};

export default Header;