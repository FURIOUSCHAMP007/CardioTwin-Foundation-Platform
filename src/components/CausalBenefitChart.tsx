import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

interface DataPoint {
  month: number;
  benefit: number;
}

interface ChartProps {
  data: DataPoint[];
  height?: number;
}

export const CausalBenefitChart: React.FC<ChartProps> = ({ data, height = 220 }) => {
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
    if (!chartRef.current || data.length === 0) return;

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
      .domain(d3.extent(data, (d: DataPoint) => d.month) as [number, number])
      .range([0, chartWidth]);

    const yExtent = d3.extent(data, (d: DataPoint) => d.benefit) as [number, number];
    const y = d3.scaleLinear()
      .domain([Math.min(0, yExtent[0] - 5), yExtent[1] + 5])
      .range([chartHeight, 0]);

    svg.append('g').attr('transform', `translate(0,${chartHeight})`).call(d3.axisBottom(x).ticks(6));
    svg.append('g').call(d3.axisLeft(y).ticks(5));

    const area = d3.area<DataPoint>()
      .x(d => x(d.month))
      .y0(chartHeight)
      .y1(d => y(d.benefit));

    svg.append('path')
      .datum(data)
      .attr('fill', '#8b5cf6')
      .attr('fill-opacity', 0.2)
      .attr('d', area as any);

    svg.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#8b5cf6')
      .attr('stroke-width', 3)
      .attr('d', d3.line<DataPoint>().x(d => x(d.month)).y(d => y(d.benefit)) as any);

    svg.append('text').attr('x', chartWidth/2).attr('y', -20).attr('text-anchor', 'middle').attr('class', 'font-bold fill-slate-900').text('Net Clinical Benefit over Time');
    svg.append('text').attr('x', -30).attr('y', chartHeight/2).attr('text-anchor', 'middle').attr('transform', `rotate(-90, -30, ${chartHeight/2})`).attr('class', 'text-xs fill-slate-500').text('Survival Gain (%)');

  }, [data, dimensions]);

  return <div ref={chartRef} className="flex-1 w-full" />;
}
