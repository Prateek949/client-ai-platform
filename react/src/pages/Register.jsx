import React, { useState } from "react";
import { 
  Box, TextField, Button, Typography, Paper, Stack,GlobalStyles, 
  MenuItem, IconButton, InputAdornment, Container, Alert 
} from "@mui/material";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

const Register = () => {
  const navigate = useNavigate();
  
  // State for Form Fields
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "Employee", // Default role
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Handle Input Changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await axios.post("http://localhost:5000/api/auth/register", formData);
      
      // On success, save token and redirect
      if (res.data.success) {
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user", JSON.stringify(res.data.user));
        
        // Redirect based on role
        if (formData.role === "Admin" || formData.role === "Team Leader") {
          navigate("/analytics");
        } else {
          navigate("/");
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
     <GlobalStyles styles={{ 
        body: { margin: 0, padding: 0, overflow: 'hidden' }, 
        html: { margin: 0, padding: 0 } 
      }} />
    <Box sx={{ height: "100vh", display: "flex", bgcolor: "#f8fafc" }}>
      
      {/* LEFT SIDE: BRANDING (Matches Login) */}
      <Box sx={{ 
        flex: 1, 
        display: { xs: 'none', md: 'flex' }, 
        background: "linear-gradient(135deg, #a855f7 0%, #6366f1 100%)", // Swapped gradient for variety
        flexDirection: "column", 
        justifyContent: "center", 
        p: 8, 
        color: "white"
      }}>
        <Typography variant="h2" fontWeight={900} sx={{ letterSpacing: '-2px' }}>
          JOIN SUPPORT.AI
        </Typography>
        <Typography variant="h5" sx={{ mt: 2, opacity: 0.9, fontWeight: 300 }}>
          Empower your support team with AI-driven sentiment analysis and automated workflows.
        </Typography>
      </Box>

      {/* RIGHT SIDE: REGISTRATION FORM */}
      <Box sx={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", p: 4 }}>
        <Container maxWidth="xs">
          <Paper elevation={0} sx={{ bgcolor: 'transparent' }}>
            <Typography variant="h4" fontWeight={800} gutterBottom sx={{ color: "#1e293b" }}>
              Create Account
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 4 }}>
              Get started with your 14-day free trial.
            </Typography>

            {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}

            <form onSubmit={handleSubmit}>
              <Stack spacing={2.5}>
                <TextField 
                  label="Full Name" 
                  name="name"
                  fullWidth required 
                  value={formData.name} 
                  onChange={handleChange}
                />

                <TextField 
                  label="Email Address" 
                  name="email"
                  type="email"
                  fullWidth required 
                  value={formData.email} 
                  onChange={handleChange}
                />

                <TextField
                  select
                  label="Your Role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  fullWidth
                >
                  <MenuItem value="Client">Client (Submit Tickets)</MenuItem>
                  <MenuItem value="Employee">Support Agent</MenuItem>
                  <MenuItem value="Team Leader">Team Leader</MenuItem>
                  <MenuItem value="Admin">System Admin</MenuItem>
                  <MenuItem value="Testing">QA / Testing</MenuItem>
                </TextField>

                <TextField 
                  label="Password" 
                  name="password"
                  type={showPassword ? "text" : "password"} 
                  fullWidth required
                  value={formData.password} 
                  onChange={handleChange}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />

                <Button 
                  type="submit" 
                  variant="contained" 
                  fullWidth 
                  size="large"
                  disabled={loading}
                  sx={{ 
                    py: 1.8, 
                    borderRadius: 3, 
                    fontWeight: 800, 
                    bgcolor: "#6366f1", 
                    textTransform: 'none',
                    fontSize: '1rem',
                    boxShadow: '0 4px 14px 0 rgba(99, 102, 241, 0.39)',
                    '&:hover': { bgcolor: '#4f46e5' }
                  }}
                >
                  {loading ? "Creating Account..." : "Get Started Now"}
                </Button>
              </Stack>
            </form>

            <Typography sx={{ mt: 4, textAlign: 'center', color: "#64748b" }}>
              Already have an account?{" "}
              <Link to="/login" style={{ color: '#6366f1', textDecoration: 'none', fontWeight: 800 }}>
                Log in here
              </Link>
            </Typography>
          </Paper>
        </Container>
      </Box>
    </Box>
  </>
  );
};

export default Register;