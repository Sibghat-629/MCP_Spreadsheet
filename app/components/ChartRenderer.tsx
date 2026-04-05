"use client";

import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { SpreadsheetData } from '../types';
import { ChartBar, ChartLine, ChartPie, ChartArea } from 'lucide-react';

interface ChartRendererProps {
  spreadsheet: SpreadsheetData;
}

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c084fc', '#d8b4fe', '#f0abfc'];

const ChartRenderer: React.FC<ChartRendererProps> = ({ spreadsheet }) => {
  const [chartType, setChartType] = React.useState<'bar' | 'line' | 'area' | 'pie'>('bar');

  // Convert spreadsheet rows to chart data
  const chartData = useMemo(() => {
    if (!spreadsheet.rows || spreadsheet.rows.length < 2) return [];

    const headers = spreadsheet.rows[0].map(cell => cell.value || 'Header');
    const rows = spreadsheet.rows.slice(1);

    return rows.map((row, index) => {
      const dataPoint: any = { name: row[0]?.value || `Row ${index + 1}` };
      headers.forEach((header, i) => {
        if (i === 0) return; // Skip the first column (label)
        const val = parseFloat(row[i]?.value || '0');
        if (!isNaN(val)) {
            dataPoint[header] = val;
        }
      });
      return dataPoint;
    });
  }, [spreadsheet]);

  const series = useMemo(() => {
    if (!spreadsheet.rows || spreadsheet.rows.length === 0) return [];
    return spreadsheet.rows[0].slice(1).map(cell => cell.value || 'Value');
  }, [spreadsheet]);

  if (chartData.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-muted-foreground bg-secondary/20 rounded-xl border border-dashed border-border/50">
        <ChartBar className="w-8 h-8 mb-2 opacity-20" />
        <p className="text-sm">Not enough data to generate charts. Add more rows/columns with numbers.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-scale-in">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold gradient-text flex items-center gap-2">
          Visual Analysis
        </h3>
        <div className="flex bg-secondary/50 p-1 rounded-lg border border-border/30">
          {[
            { icon: ChartBar, type: 'bar' as const },
            { icon: ChartLine, type: 'line' as const },
            { icon: ChartArea, type: 'area' as const },
            { icon: ChartPie, type: 'pie' as const },
          ].map(({ icon: Icon, type }) => (
            <button
              key={type}
              onClick={() => setChartType(type)}
              className={`p-1.5 rounded-md transition-all duration-200 ${
                chartType === type
                  ? "bg-card text-primary shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
            </button>
          ))}
        </div>
      </div>

      <div className="h-[300px] w-full bg-card/40 rounded-2xl p-4 border border-border/50 shadow-inner group">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'bar' ? (
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis dataKey="name" fontSize={10} tick={{ fill: 'currentColor' }} opacity={0.5} />
              <YAxis fontSize={10} tick={{ fill: 'currentColor' }} opacity={0.5} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'var(--card)', 
                  border: '1px solid var(--border)', 
                  borderRadius: '12px',
                  fontSize: '12px'
                }} 
              />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '10px' }} />
              {series.map((s, index) => (
                <Bar key={s} dataKey={s} fill={COLORS[index % COLORS.length]} radius={[4, 4, 0, 0]} />
              ))}
            </BarChart>
          ) : chartType === 'line' ? (
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis dataKey="name" fontSize={10} opacity={0.5} />
              <YAxis fontSize={10} opacity={0.5} />
              <Tooltip 
                contentStyle={{ 
                    backgroundColor: 'var(--card)', 
                    border: '1px solid var(--border)', 
                    borderRadius: '12px' 
                }} 
              />
              <Legend verticalAlign="top" height={36} />
              {series.map((s, index) => (
                <Line
                  key={s}
                  type="monotone"
                  dataKey={s}
                  stroke={COLORS[index % COLORS.length]}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              ))}
            </LineChart>
          ) : chartType === 'area' ? (
            <AreaChart data={chartData}>
              <defs>
                {series.map((s, index) => (
                  <linearGradient key={`grad-${s}`} id={`color-${s}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS[index % COLORS.length]} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={COLORS[index % COLORS.length]} stopOpacity={0}/>
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
              <XAxis dataKey="name" fontSize={10} opacity={0.5} />
              <YAxis fontSize={10} opacity={0.5} />
              <Tooltip contentStyle={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }} />
              <Legend verticalAlign="top" height={36} />
              {series.map((s, index) => (
                <Area
                  key={s}
                  type="monotone"
                  dataKey={s}
                  stroke={COLORS[index % COLORS.length]}
                  fillOpacity={1}
                  fill={`url(#color-${s})`}
                />
              ))}
            </AreaChart>
          ) : (
            <PieChart>
              <Pie
                data={chartData}
                dataKey={series[0]}
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                label
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }} />
              <Legend />
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ChartRenderer;
