import React from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { Card } from './UI';

export function TemperatureChart({ data, min = 2, max = 8 }) {
  if (!data || data.length === 0) {
    return (
      <Card>
        <p className="text-gray-400 text-center py-8">No temperature data available</p>
      </Card>
    );
  }

  return (
    <Card>
      <h3 className="text-lg font-semibold text-white mb-4">Temperature Over Time</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis
            dataKey="recordedAt"
            stroke="#94a3b8"
            style={{ fontSize: '12px' }}
          />
          <YAxis stroke="#94a3b8" style={{ fontSize: '12px' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #475569',
              borderRadius: '8px',
            }}
            labelStyle={{ color: '#e2e8f0' }}
          />
          <Legend />
          <ReferenceLine y={min} stroke="#f97316" label="Min" strokeDasharray="5 5" />
          <ReferenceLine y={max} stroke="#f97316" label="Max" strokeDasharray="5 5" />
          <Line
            type="monotone"
            dataKey="temperature"
            stroke="#0ea5e9"
            dot={false}
            strokeWidth={2}
            name="Temperature (°C)"
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}

export function HumidityChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <Card>
        <p className="text-gray-400 text-center py-8">No humidity data available</p>
      </Card>
    );
  }

  return (
    <Card>
      <h3 className="text-lg font-semibold text-white mb-4">Humidity Over Time</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis
            dataKey="recordedAt"
            stroke="#94a3b8"
            style={{ fontSize: '12px' }}
          />
          <YAxis stroke="#94a3b8" style={{ fontSize: '12px' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #475569',
              borderRadius: '8px',
            }}
            labelStyle={{ color: '#e2e8f0' }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="humidity"
            stroke="#10b981"
            dot={false}
            strokeWidth={2}
            name="Humidity (%)"
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}

export function StatisticsCard({ title, value, unit = '', color = 'accent' }) {
  const colorMap = {
    accent: 'text-accent',
    success: 'text-success',
    warning: 'text-warning',
    danger: 'text-danger',
  };

  return (
    <Card>
      <p className="text-gray-400 text-sm mb-2">{title}</p>
      <p className={`text-3xl font-bold ${colorMap[color]}`}>
        {value}
        {unit && <span className="text-lg ml-1">{unit}</span>}
      </p>
    </Card>
  );
}

export function DrugStatusTimeline({ transfers }) {
  if (!transfers || transfers.length === 0) {
    return (
      <Card>
        <p className="text-gray-400 text-center py-8">No transfer history</p>
      </Card>
    );
  }

  return (
    <Card>
      <h3 className="text-lg font-semibold text-white mb-6">Transfer History</h3>
      <div className="space-y-4">
        {transfers.map((transfer, index) => (
          <div key={index} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="w-3 h-3 rounded-full bg-accent"></div>
              {index !== transfers.length - 1 && (
                <div className="w-0.5 h-12 bg-slate-700 my-2"></div>
              )}
            </div>
            <div className="pb-4">
              <p className="text-white font-medium">
                {transfer.from?.slice(0, 6)}...{transfer.from?.slice(-4)} →{' '}
                {transfer.to?.slice(0, 6)}...{transfer.to?.slice(-4)}
              </p>
              <p className="text-sm text-gray-400">{transfer.location}</p>
              <p className="text-xs text-gray-500 mt-1">{transfer.timestamp}</p>
              {transfer.notes && (
                <p className="text-sm text-gray-300 mt-2">{transfer.notes}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
