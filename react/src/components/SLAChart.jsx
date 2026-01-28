import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const SLAChart = ({ slaStats }) => {
  // Map Object to Array for Recharts
  const data = [
    { name: "On Track", value: slaStats.onTrack, color: "#10b981" },
    { name: "At Risk", value: slaStats.atRisk, color: "#f59e0b" },
    { name: "Breached", value: slaStats.breached, color: "#ef4444" },
  ].filter(item => item.value > 0);

  return (
    <ResponsiveContainer width="100%" height={250}>
      <PieChart>
        <Pie
          data={data}
          innerRadius={60}
          outerRadius={80}
          paddingAngle={5}
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default SLAChart;