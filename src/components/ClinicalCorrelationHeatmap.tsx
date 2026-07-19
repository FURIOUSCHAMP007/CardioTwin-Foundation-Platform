import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

interface HeatmapProps {
  patients: any[];
}

export const ClinicalCorrelationHeatmap: React.FC<HeatmapProps> = ({ patients }) => {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chartRef.current || patients.length === 0) return;

    d3.select(chartRef.current).selectAll('*').remove();

    const margin = { top: 60, right: 20, bottom: 60, left: 100 };
    const width = 600 - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    const metrics = ['ejectionFraction', 'bnp', 'lvedv', 'adherence', 'kidneyRisk'];
    
    // Process data
    const data = patients.map(p => ({
        name: p.name,
        values: [
            p.ejectionFraction,
            Math.min(p.bnp / 10, 100), // normalized
            Math.min(p.lvedv / 3, 100),
            Object.values(p.medications).filter(v => v).length * 20,
            p.trajectory.kidneyRisk[p.trajectory.kidneyRisk.length - 1]
        ]
    }));

    const svg = d3.select(chartRef.current)
      .append('svg')
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scaleBand().domain(metrics).range([0, width]).padding(0.05);
    const y = d3.scaleBand().domain(data.map(d => d.name)).range([0, height]).padding(0.05);
    const color = d3.scaleSequential(d3.interpolateRdYlGn).domain([100, 0]);

    svg.selectAll()
      .data(data.flatMap((d, i) => d.values.map((v, j) => ({ patient: d.name, metric: metrics[j], value: v }))))
      .enter()
      .append('rect')
      .attr('x', (d: any) => x(d.metric)!)
      .attr('y', (d: any) => y(d.patient)!)
      .attr('width', x.bandwidth())
      .attr('height', y.bandwidth())
      .style('fill', (d: any) => color(d.value));

    svg.append('g').call(d3.axisTop(x));
    svg.append('g').call(d3.axisLeft(y));

  }, [patients]);

  return <div ref={chartRef} className="w-full overflow-x-auto" />;
};
