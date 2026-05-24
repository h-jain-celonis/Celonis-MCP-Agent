import type { ReactNode } from "react";

type KpiCardProps = {
  icon?: ReactNode;
  label: string;
  value: string;
  tone?: "light" | "dark";
};

export function KpiCard({ icon, label, value, tone = "light" }: KpiCardProps) {
  return (
    <div className={`kpi-card ${tone}`}>
      <div>{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
