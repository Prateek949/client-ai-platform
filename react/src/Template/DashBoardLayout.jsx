import React from "react";
import { Box ,GlobalStyles} from "@mui/material";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { useAuth } from "../context/AuthContext";

const DashboardLayout = ({ children, toggleTheme }) => {
  const { user } = useAuth();
  const isClient = user?.role === "Client";

  return (
    <> <GlobalStyles styles={{ 
        body: { margin: 0, padding: 0, overflowX: 'hidden' },
        html: { margin: 0, padding: 0, width: '100%', height: '100%' },
        "#root": { width: '100%', height: '100%' }
      }} />
    <Box sx={{ 
      display: "flex", 
      width: "100%", // Use 100% to avoid horizontal scrollbar bugs
      height: "100vh", 
      overflow: "hidden",
      bgcolor: "#f8fafc" 
    }}>
      {/* 1. SIDEBAR: Hidden for Clients */}
      {!isClient && <Sidebar />}

      <Box 
        component="main" 
        sx={{ 
          flexGrow: 1, 
          // 2. WIDTH CALCULATION: 
          // If Client, take full 100%. If Staff, take 100% minus sidebar width.
          width: isClient ? "100%" : "calc(100% - 260px)", 
          height: "100vh", 
          overflowY: "auto", // Allow vertical scroll for long content
          overflowX: "hidden", // Prevent the "spoiled" horizontal space
          display: "flex",
          flexDirection: "column",
          transition: "all 0.3s ease" // Smooth transition if role changes
        }}
      >
        <Header toggleTheme={toggleTheme} />
        
        {/* 3. CONTENT AREA: Set width to 100% here too */}
        <Box sx={{ p: 0, width: "100%", flexGrow: 1 }}>
          {children}
        </Box>
      </Box>
    </Box>
    </>
  );
};

export default DashboardLayout;