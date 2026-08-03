'use client';

import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

const trendData = [
  { month: 'Aug', income: 150000, expenses: 10000 },
  { month: 'Sep', income: 152000, expenses: 35000 },
  { month: 'Oct', income: 155000, expenses: 80000 },
  { month: 'Nov', income: 155000, expenses: 135000 },
  { month: 'Dec', income: 160000, expenses: 145000 },
];

const allocationData = [
  { name: 'Events & Activities', value: 50000, color: '#0033a0' },
  { name: 'Office Supplies', value: 15000, color: '#ffb81c' },
  { name: 'Student Welfare', value: 35000, color: '#10b981' },
  { name: 'Academic Programs', value: 30000, color: '#f59e0b' },
  { name: 'Operations', value: 20000, color: '#dc2626' },
];

export function IncomeExpenseTrendChart() {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={trendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#dc2626" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#dc2626" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} tickFormatter={(val) => `₱${val/1000}k`} />
          <Tooltip 
            formatter={(value) => `₱${value.toLocaleString()}`}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
          <Legend wrapperStyle={{ paddingTop: '10px' }} />
          <Area type="monotone" dataKey="income" name="Cumulative Income" stroke="#10b981" fillOpacity={1} fill="url(#colorIncome)" />
          <Area type="monotone" dataKey="expenses" name="Cumulative Expenses" stroke="#dc2626" fillOpacity={1} fill="url(#colorExpense)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DetailedAllocationChart() {
  return (
    <div className="h-[300px] w-full flex items-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={allocationData}
            cx="50%"
            cy="50%"
            innerRadius={80}
            outerRadius={110}
            paddingAngle={2}
            dataKey="value"
          >
            {allocationData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value) => `₱${value.toLocaleString()}`}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
