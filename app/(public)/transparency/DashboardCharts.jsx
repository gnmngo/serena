'use client';

import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from 'recharts';

const budgetData = [
  { name: 'Events & Activities', value: 50000, color: '#0033a0' },
  { name: 'Office Supplies', value: 15000, color: '#ffb81c' },
  { name: 'Student Welfare', value: 35000, color: '#10b981' },
  { name: 'Academic Programs', value: 30000, color: '#f59e0b' },
  { name: 'Operations', value: 20000, color: '#dc2626' },
];

const timelineData = [
  { month: 'Aug', budget: 150000, spent: 10000 },
  { month: 'Sep', budget: 140000, spent: 25000 },
  { month: 'Oct', budget: 115000, spent: 45000 },
  { month: 'Nov', budget: 70000, spent: 55000 },
  { month: 'Dec', budget: 15000, spent: 65000 },
];

export function BudgetAllocationChart() {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={budgetData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
          >
            {budgetData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value) => `₱${value.toLocaleString()}`}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex flex-wrap justify-center gap-4 mt-4">
        {budgetData.map((item, i) => (
          <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
            {item.name}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SpendingTimelineChart() {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={timelineData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} tickFormatter={(val) => `₱${val/1000}k`} />
          <Tooltip 
            cursor={{ fill: '#f3f4f6' }}
            formatter={(value) => `₱${value.toLocaleString()}`}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
          <Bar dataKey="spent" name="Amount Spent" fill="#0033a0" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
