import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

interface ChartProps {
  patient: any;
  height?: number;
}

export const ClinicalBenefitChart: React.FC<ChartProps> = ({ patient, height = 220 }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 400, height: height });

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
    if (!chartRef.current || !patient || !patient.trajectory) return;

    d3.select(chartRef.current).selectAll('*').remove();

    const margin = { top: 40, right: 30, bottom: 40, left: 60 };
    const chartWidth = dimensions.width - margin.left - margin.right;
    const chartHeight = dimensions.height - margin.top - margin.bottom;

    if (chartWidth < 0) return;

    // Calculate Net Clinical Benefit (Simplified)
    const netBenefits = patient.trajectory.months.map((m: number, i: number) => {
        const ef = patient.trajectory.ef[i] || 0;
        const risk = patient.trajectory.kidneyRisk[i] || 0;
        return (ef - 20) - (risk / 2);
    });

    const svg = d3.select(chartRef.current)
      .append('svg')
      .attr('width', dimensions.width)
      .attr('height', dimensions.height)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear()
      .domain(d3.extent(patient.trajectory.months) as [number, number])
      .range([0, chartWidth]);

    const yExtent = d3.extent(netBenefits) as [number, number];
    const y = d3.scaleLinear()
      .domain([Math.min(0, yExtent[0] - 5), yExtent[1] + 5])
      .range([chartHeight, 0]);

    svg.append('g').attr('transform', `translate(0,${chartHeight})`).call(d3.axisBottom(x).ticks(4));
    svg.append('g').call(d3.axisLeft(y).ticks(5));

    const line = d3.line<number>()
      .x((d, i) => x(patient.trajectory.months[i]))
      .y(d => y(d));

    svg.append('path')
      .datum(netBenefits)
      .attr('fill', 'none')
      .attr('stroke', '#8b5cf6')
      .attr('stroke-width', 3)
      .attr('d', line as any);

    svg.append('text').attr('x', chartWidth/2).attr('y', -20).attr('text-anchor', 'middle').attr('class', 'font-bold fill-slate-900').text('Net Clinical Benefit');
    svg.append('text').attr('x', -30).attr('y', chartHeight/2).attr('text-anchor', 'middle').attr('transform', `rotate(-90, -30, ${chartHeight/2})`).attr('class', 'text-xs fill-slate-500').text('Score');

  }, [patient, dimensions]);

  return <div ref={chartRef} className="flex-1 w-full" />;
}
