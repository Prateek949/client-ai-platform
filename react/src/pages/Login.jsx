import React, { useState } from "react";
import { Box, TextField, Button, Typography, Paper,GlobalStyles, Stack, InputAdornment, IconButton } from "@mui/material";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = await login(email, password);
      
      if (user.role === "Admin" || user.role === "Team Leader") navigate("/");
      else if(user.role === "Client") navigate("/portal");
      else navigate("/");
    } catch (err) {
      alert("Login Failed: Check credentials");
    }
  };

  return (
    <>
     <GlobalStyles styles={{ 
        body: { margin: 0, padding: 0, overflow: 'hidden' }, 
        html: { margin: 0, padding: 0 } 
      }} />
    <Box sx={{ height: "100vh", display: "flex", bgcolor: "#f8fafc",width:"100vw",overflow:"hidden"} }>
      {/* LEFT SIDE: DESIGN */}
      <Box sx={{ 
        flex: 1, display: { xs: 'none', md: 'flex' }, 
        background: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
        flexDirection: "column", justifyContent: "center", p: 8, color: "white"
      }}>
        <Typography variant="h2" fontWeight={900}>SUPPORT.AI</Typography>
        <Typography variant="h5" sx={{ mt: 2, opacity: 0.8 }}>
          The world's first sentiment-aware client support engine.
        </Typography>
      </Box>

      {/* RIGHT SIDE: FORM */}
      <Box sx={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", p: 4 }}>
        <Paper elevation={0} sx={{ maxWidth: 400, width: "100%", bgcolor: 'transparent' }}>
          <Typography variant="h4" fontWeight={800} gutterBottom>Welcome Back</Typography>
          <Typography color="text.secondary" sx={{ mb: 4 }}>Enter details to access your dashboard</Typography>

          <form onSubmit={handleSubmit}>
            <Stack spacing={3}>
              <TextField 
                label="Email" fullWidth required 
                value={email} onChange={(e) => setEmail(e.target.value)}
              />
              <TextField 
                label="Password" type={showPassword ? "text" : "password"} fullWidth required
                value={password} onChange={(e) => setPassword(e.target.value)}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)}><Visibility fontSize="small"/></IconButton>
                    </InputAdornment>
                  )
                }}
              />
              <Button 
                type="submit" variant="contained" fullWidth size="large"
                sx={{ py: 1.5, borderRadius: 2, fontWeight: 700, bgcolor: "#6366f1", textTransform: 'none' }}
              >
                Sign In
              </Button>
            </Stack>
          </form>

          <Typography sx={{ mt: 3, textAlign: 'center', variant: 'body2' }}>
            Don't have an account? <Link to="/register" style={{ color: '#6366f1', textDecoration: 'none', fontWeight: 700 }}>Join Now</Link>
          </Typography>
        </Paper>
      </Box>
    </Box>

    </>
  );
};

export default Login;