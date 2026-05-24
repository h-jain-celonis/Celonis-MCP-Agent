"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const sampleData = [
  { name: "Vendor A", value: 42 },
  { name: "Vendor B", value: 31 },
  { name: "Vendor C", value: 24 },
  { name: "Vendor D", value: 18 }
];

export function ChartCard({ title = "Top drivers" }: { title?: string }) {
  return (
    <section className="chart-card">
      <h3>{title}</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={sampleData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="value" fill="#111111" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </section>
  );
}
