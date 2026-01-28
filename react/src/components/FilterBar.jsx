import { Stack, TextField, MenuItem, Select, FormControl, InputLabel, Box } from "@mui/material";

const FilterBar = ({ filters, setFilters }) => {
  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  return (
    <Box sx={{ p: 2, bgcolor: 'white', borderRadius: 3, mb: 3, border: '1px solid #e2e8f0' }}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        
        {/* GLOBAL SEARCH */}
        <TextField 
          label="Search Tickets" 
          name="search" 
          size="small" 
          sx={{ flexGrow: 1 }}
          value={filters.search}
          onChange={handleChange}
        />

        {/* STATUS FILTER */}
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Status</InputLabel>
          <Select name="status" value={filters.status} label="Status" onChange={handleChange}>
            <MenuItem value="All">All Status</MenuItem>
            <MenuItem value="New">New</MenuItem>
            <MenuItem value="In Progress">In Progress</MenuItem>
            <MenuItem value="Resolved">Resolved</MenuItem>
          </Select>
        </FormControl>

        {/* PRIORITY FILTER */}
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Priority</InputLabel>
          <Select name="priority" value={filters.priority} label="Priority" onChange={handleChange}>
            <MenuItem value="All">All Priority</MenuItem>
            <MenuItem value="High">High</MenuItem>
            <MenuItem value="Medium">Medium</MenuItem>
            <MenuItem value="Low">Low</MenuItem>
          </Select>
        </FormControl>

        {/* SENTIMENT FILTER (The AI Feature) */}
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>AI Sentiment</InputLabel>
          <Select name="sentiment" value={filters.sentiment} label="AI Sentiment" onChange={handleChange}>
            <MenuItem value="All">All Moods</MenuItem>
            <MenuItem value="Positive">Positive</MenuItem>
            <MenuItem value="Neutral">Neutral</MenuItem>
            <MenuItem value="Negative">Negative</MenuItem>
          </Select>
        </FormControl>

      </Stack>
    </Box>
  );
};

export default FilterBar;