import {
  Card, CardContent, Typography, Chip,
  Stack, Box, Divider, Checkbox
} from "@mui/material";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import PsychologyIcon from "@mui/icons-material/Psychology";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { useNavigate } from "react-router-dom";

const getColor = (status) => {
  if (status === "Breached") return "#d32f2f";
  if (status === "At Risk") return "#ed6c02";
  return "#2e7d32";
};

// 🆕 added `isClient` prop
const TicketCard = ({
  ticket,
  onClick,
  selected = false,
  onSelect,
  isClient = false,
}) => {
  const navigate = useNavigate();

  const isUrgent =
    ticket.remainingTimeHours < 2 && ticket.slaStatus !== "Breached";

  const handleCheckboxClick = (e) => {
    e.stopPropagation();
    onSelect && onSelect(ticket._id);
  };

  const handleCardClick = () => {
    if (isClient) {
      navigate(`/portal/ticket/${ticket._id}`);
    } else if (onClick) {
      onClick();
    }
  };

  return (
    <Card
      sx={{
        display: "flex",
        alignItems: "center",
        mb: 2,
        borderRadius: "12px",
        transition: "all 0.2s ease-in-out",
        border: selected ? "2px solid #6366f1" : "1px solid transparent",
        borderLeft: `6px solid ${getColor(ticket.slaStatus)}`,
        bgcolor: selected ? "#f5f3ff" : "white",
        boxShadow: selected
          ? "0 4px 20px rgba(99,102,241,0.15)"
          : "0 2px 8px rgba(0,0,0,0.06)",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: "0 6px 20px rgba(0,0,0,0.1)",
        },
      }}
    >
      {/* 🆕 Checkbox hidden for Client */}
      {!isClient && (
        <Box sx={{ pl: 1 }}>
          <Checkbox
            checked={selected}
            onClick={handleCheckboxClick}
            sx={{
              color: "#cbd5e1",
              "&.Mui-checked": { color: "#6366f1" },
            }}
          />
        </Box>
      )}

      <Box sx={{ flexGrow: 1, cursor: "pointer" }} onClick={handleCardClick}>
        <CardContent sx={{ p: "16px !important" }}>
          <Stack direction="row" justifyContent="space-between" mb={1}>
            <Typography fontWeight={700}>{ticket.title}</Typography>
            <Chip
              label={ticket.slaStatus}
              size="small"
              sx={{
                backgroundColor: getColor(ticket.slaStatus),
                color: "#fff",
                fontWeight: "bold",
              }}
            />
          </Stack>

          <Typography variant="body2" sx={{ color: "#64748b", mb: 2 }}>
            {ticket.description}
          </Typography>

          <Divider sx={{ my: 1.5 }} />

          <Stack direction="row" justifyContent="space-between">
            <Box display="flex" gap={0.5}>
              <PsychologyIcon sx={{ fontSize: 18, color: "#6366f1" }} />
              <Typography variant="caption">
                AI: {ticket.sentiment}
              </Typography>
            </Box>

            <Box
              display="flex"
              gap={1}
              color={isUrgent ? "#d32f2f" : "#64748b"}
            >
              {ticket.slaStatus === "Breached"
                ? <ErrorOutlineIcon fontSize="small" />
                : <AccessTimeIcon fontSize="small" />
              }
              <Typography variant="caption" fontWeight={700}>
                {ticket.slaStatus === "Breached"
                  ? "SLA Breached"
                  : `${ticket.remainingTimeHours} hrs left`}
              </Typography>
            </Box>
          </Stack>
        </CardContent>
      </Box>
    </Card>
  );
};

export default TicketCard;
