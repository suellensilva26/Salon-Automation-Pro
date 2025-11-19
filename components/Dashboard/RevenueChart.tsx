"use client"
import React from 'react'

type Point = { label: string; real: number; potencial?: number; semanaAnterior?: number }

export default function RevenueChart({ chartData }: { chartData: Point[] }) {
  // Minimal inline SVG line chart to avoid external deps.
  const width = 600
  const height = 220
  const padding = 32
  const maxY = Math.max(1, ...chartData.map(d => Math.max(d.real, d.potencial || 0, d.semanaAnterior || 0)))

  const x = (i: number) => padding + i * ((width - padding * 2) / Math.max(1, chartData.length - 1))
  const y = (v: number) => height - padding - (v / maxY) * (height - padding * 2)

  const path = (values: number[]) => values.map((v, i) => `${i ? 'L' : 'M'} ${x(i)} ${y(v)}`).join(' ')

  return (
    <div className="border rounded-lg p-4 shadow-sm">
      <h3 className="font-semibold mb-2">Receita (Últimos 7 dias)</h3>
      <div className="overflow-x-auto">
        <svg width={width} height={height} className="min-w-[600px]">
          {/* axes */}
          <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#cbd5e1" />
          <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#cbd5e1" />

          {/* semana anterior dotted */}
          {chartData.some(d => d.semanaAnterior !== undefined) && (
            <path d={path(chartData.map(d => d.semanaAnterior || 0))} stroke="#64748b" fill="none" strokeDasharray="4 4" />
          )}
          {/* potencial */}
          {chartData.some(d => d.potencial !== undefined) && (
            <path d={path(chartData.map(d => d.potencial || 0))} stroke="#f59e0b" fill="none" />
          )}
          {/* real */}
          <path d={path(chartData.map(d => d.real))} stroke="#2563eb" fill="none" />

          {/* points */}
          {chartData.map((d, i) => (
            <g key={i}>
              <circle cx={x(i)} cy={y(d.real)} r={3} fill="#2563eb" />
            </g>
          ))}

          {/* labels */}
          {chartData.map((d, i) => (
            <text key={i} x={x(i)} y={height - padding + 16} fontSize={12} textAnchor="middle" fill="#334155">
              {d.label}
            </text>
          ))}
        </svg>
      </div>
      <p className="text-xs text-slate-500 mt-2">Linha sólida: receita real · Amarela: potencial · Pontilhada: semana anterior</p>
    </div>
  )
}