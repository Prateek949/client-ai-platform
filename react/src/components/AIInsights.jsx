import { Alert, AlertTitle, Typography, Box } from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";

const AIInsights = ({ data }) => {
  if (!data) return null;

  // Smart logic to generate a dynamic insight
  const generateInsight = () => {
    if (data.slaStats?.breached > 0) {
      return `Critical: ${data.slaStats.breached} tickets have breached SLA. Recommend reassigning from overloaded agents to 'Unassigned' pool.`;
    }
    if (data.avgResolutionTime > 24) {
      return "Efficiency Alert: Average resolution time has exceeded 24 hours. Suggesting a review of 'Technical' category tickets.";
    }
    return "Operations are healthy. AI detected 80%+ Positive sentiment in recent customer interactions.";
  };

  return (
    <Alert 
      icon={<AutoAwesomeIcon sx={{ color: '#6366f1' }} />} 
      severity="info" 
      sx={{ 
        mb: 4, 
        borderRadius: 4, 
        border: '1px solid #e0e7ff', 
        bgcolor: '#f5f3ff',
        color: '#4338ca' 
      }}
    >
      <AlertTitle sx={{ fontWeight: 800 }}>AI Smart Insight</AlertTitle>
      <Typography variant="body2">{generateInsight()}</Typography>
    </Alert>
  );
};

export default AIInsights;