import { AreaChart as RechartsAreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DataPoint {
  label: string;
  orders: number;
  revenue: number;
}

interface AreaChartProps {
  data: DataPoint[];
  height?: number;
}

export default function AreaChart({ data, height = 220 }: AreaChartProps) {
  if (data.length === 0) {
    return (
      <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>
        No data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsAreaChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e5" />
        <XAxis dataKey="label" stroke="#737373" fontSize={11} tickMargin={8} />
        <YAxis stroke="#737373" fontSize={11} width={30} />
        <Tooltip
          contentStyle={{
            background: 'white',
            border: '1px solid #e5e5e5',
            borderRadius: '8px',
            fontSize: '12px',
          }}
          formatter={(value, name) => [
            name === 'revenue' ? `₱${Number(value).toLocaleString()}` : value,
            name === 'revenue' ? 'Revenue' : 'Orders'
          ]}
        />
        <Area
          type="monotone"
          dataKey="orders"
          stackId="1"
          stroke="#3b82f6"
          fill="#dbeafe"
          name="Orders"
        />
        <Area
          type="monotone"
          dataKey="revenue"
          stackId="2"
          stroke="#171717"
          fill="#e5e5e5"
          name="Revenue"
        />
      </RechartsAreaChart>
    </ResponsiveContainer>
  );
}
