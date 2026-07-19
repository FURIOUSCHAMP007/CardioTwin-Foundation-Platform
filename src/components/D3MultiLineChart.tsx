import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

interface PatientData {
  name: string;
  trajectory: Record<string, number[]>;
  months: number[];
}

interface ChartProps {
  patients: { data: any; color: string; dash?: string; name?: string }[];
  metric: { id: string; title: string; unit: string };
  height?: number;
}

export const D3MultiLineChart: React.FC<ChartProps> = ({ patients, metric, height = 220 }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 300, height: height });

  useEffect(() => {
    if (!chartRef.current) return;

    const observer = new ResizeObserver(entries => {
      for (let entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: height
        });
      }
    });

    observer.observe(chartRef.current);
    return () => observer.disconnect();
  }, [height]);

  useEffect(() => {
    if (!chartRef.current || patients.length === 0 || !patients[0].data) return;

    d3.select(chartRef.current).selectAll('*').remove();

    const margin = { top: 40, right: 30, bottom: 40, left: 60 };
    const chartWidth = dimensions.width - margin.left - margin.right;
    const chartHeight = dimensions.height - margin.top - margin.bottom;

    if (chartWidth < 0) return;

    const svg = d3.select(chartRef.current)
      .append('svg')
      .attr('width', dimensions.width)
      .attr('height', dimensions.height)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear()
      .domain(d3.extent(patients[0].data.trajectory.months) as [number, number])
      .range([0, chartWidth]);

    const values: number[] = patients.flatMap(p => (p.data.trajectory[metric.id] as number[]) || []);
    const maxVal = d3.max(values) || 0;
    const yMax = maxVal * 1.1;

    const y = d3.scaleLinear()
      .domain([0, yMax])
      .range([chartHeight, 0]);

    svg.append('g').attr('transform', `translate(0,${chartHeight})`).call(d3.axisBottom(x).ticks(4));
    svg.append('g').call(d3.axisLeft(y).ticks(5));

    patients.forEach(p => {
      const trajectory = p.data.trajectory[metric.id] as number[];
      const upper = trajectory.map(v => v * 1.15);
      const lower = trajectory.map(v => v * 0.85);

      // Shaded Confidence Interval
      const area = d3.area<number>()
        .x((d, i) => x(p.data.trajectory.months[i]))
        .y0((d, i) => y(lower[i]))
        .y1((d, i) => y(upper[i]));

      svg.append('path')
        .datum(trajectory)
        .attr('fill', p.color)
        .attr('fill-opacity', 0.1)
        .attr('d', area as any);

      const line = d3.line<number>()
        .x((d, i) => x(p.data.trajectory.months[i]))
        .y(d => y(d));

      const path = svg.append('path')
        .datum(trajectory)
        .attr('fill', 'none')
        .attr('stroke', p.color)
        .attr('stroke-width', 3)
        .attr('d', line as any);
      
      if (p.dash) {
        path.attr('stroke-dasharray', p.dash);
      }
    });

    svg.append('text').attr('x', chartWidth/2).attr('y', -20).attr('text-anchor', 'middle').attr('class', 'font-bold fill-slate-900').text(metric.title);
    svg.append('text').attr('x', -30).attr('y', chartHeight/2).attr('text-anchor', 'middle').attr('transform', `rotate(-90, -30, ${chartHeight/2})`).attr('class', 'text-xs fill-slate-500').text(metric.unit);

  }, [patients, metric, dimensions]);

  return <div ref={chartRef} className="flex-1 w-full" />;
}
