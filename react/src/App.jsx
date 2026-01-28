import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"; // Added Navigate
import Analytics from "./pages/Analytics";
import Dashboard from "./pages/Dashboard";
import TicketsPage from "./pages/Ticket";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ClientPortal from "./pages/ClientPortal";
import TicketDetails from "./pages/TicketDetails";


const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  // Wait for context to load before checking user (prevents flashing login page)
  if (loading) return null; 

  if (!user) return <Navigate to="/login" />;
  
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" />; 
  }
  
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* PROTECTED ROUTES */}
        <Route
          path="/"
          element={
            <ProtectedRoute roles={["Admin", "Team Leader"]}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/analytics"
          element={
            <ProtectedRoute roles={["Admin", "Team Leader"]}>
              <Analytics />
            </ProtectedRoute>
          }
        />

        <Route
          path="/tickets"
          element={
            <ProtectedRoute>
              <TicketsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal"
          element={
            <ProtectedRoute roles={["Client"]}>
              <ClientPortal />
            </ProtectedRoute>
          } 
        />
        <Route
          path="/portal/ticket/:id"
          element={
            <ProtectedRoute roles={["Client"]}>
              <TicketDetails />
            </ProtectedRoute>
          }
        />
        
      </Routes>
    </BrowserRouter>
  );
}

export default App;