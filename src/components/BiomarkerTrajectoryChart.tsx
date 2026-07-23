import React, { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { PatientProfile } from '../types';

export const BiomarkerTrajectoryChart: React.FC<{ activePatient: PatientProfile }> = ({ activePatient }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || !activePatient.trajectory) return;

    const { months, bnp, ef } = activePatient.trajectory;
    // Filter to show only historical + current (months <= 0)
    const data = months
      .map((m, i) => ({ month: m, bnp: bnp[i], ef: ef[i] }))
      .filter((d) => d.month <= 0);

    const margin = { top: 30, right: 60, bottom: 40, left: 50 };
    const width = containerRef.current.clientWidth - margin.left - margin.right;
    const height = 300 - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('width', width + margin.left + margin.right)
       .attr('height', height + margin.top + margin.bottom);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear().domain(d3.extent(data, (d: any) => d.month) as [number, number]).range([0, width]);
    const yBNP = d3.scaleLinear().domain([0, (d3.max(data, (d: any) => d.bnp) as unknown as number) + 100]).range([height, 0]);
    const yEF = d3.scaleLinear().domain([0, 100]).range([height, 0]);

    g.append('g').attr('transform', `translate(0,${height})`).call(d3.axisBottom(x).ticks(5).tickFormat(d => `${d}m`));
    g.append('g').call(d3.axisLeft(yBNP).ticks(5));
    g.append('g').attr('transform', `translate(${width},0)`).call(d3.axisRight(yEF).ticks(5));

    const lineBNP = d3.line<any>().x(d => x(d.month)).y(d => yBNP(d.bnp));
    const lineEF = d3.line<any>().x(d => x(d.month)).y(d => yEF(d.ef));

    g.append('path').datum(data).attr('fill', 'none').attr('stroke', '#6366f1').attr('stroke-width', 2).attr('d', lineBNP);
    g.append('path').datum(data).attr('fill', 'none').attr('stroke', '#10b981').attr('stroke-width', 2).attr('d', lineEF);

    g.append('text').attr('x', width / 2).attr('y', -10).attr('text-anchor', 'middle').text('BNP (Blue) vs EF% (Green) Trend');

  }, [activePatient]);

  return (
    <div ref={containerRef} className="bg-slate-900 border border-slate-700 rounded-2xl p-5 shadow-inner">
      <svg ref={svgRef} className="w-full h-[300px]" />
    </div>
  );
};
