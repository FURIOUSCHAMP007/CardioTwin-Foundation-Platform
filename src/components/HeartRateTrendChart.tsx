import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { EventMarker } from '../types';

interface DataPoint {
  time: number;
  bpm: number;
  hrv: number;
}

interface ChartProps {
  data: DataPoint[];
  projectedData?: DataPoint[];
  height?: number;
  threshold?: number;
  markers?: EventMarker[];
  showMarkers?: boolean;
  visibleMarkerTypes?: string[];
  onAddMarker?: (marker: EventMarker) => void;
  onAddNote?: (time: number) => void;
  onThresholdAlert?: () => void;
}

export const HeartRateTrendChart: React.FC<ChartProps> = ({ 
  data,
  projectedData = [],
  height = 200, 
  threshold: initialThreshold = 100, 
  markers = [], 
  showMarkers = false,
  visibleMarkerTypes = ['medication', 'exercise', 'hospitalization'],
  onAddMarker,
  onAddNote,
  onThresholdAlert
}) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 400, height: height });
  const [threshold, setThreshold] = useState(initialThreshold);

  useEffect(() => {
    setThreshold(initialThreshold);
  }, [initialThreshold]);

  useEffect(() => {
    let consecutiveCount = 0;
    for (const d of data) {
      if (d.bpm > threshold) {
        consecutiveCount++;
        if (consecutiveCount >= 3) {
          if (onThresholdAlert) onThresholdAlert();
          break;
        }
      } else {
        consecutiveCount = 0;
      }
    }
  }, [data, threshold, onThresholdAlert]);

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

    const margin = { top: 20, right: 20, bottom: 30, left: 40 };
    const chartWidth = dimensions.width - margin.left - margin.right;
    const chartHeight = dimensions.height - margin.top - margin.bottom;

    const svg = d3.select(chartRef.current)
      .append('svg')
      .attr('width', dimensions.width)
      .attr('height', dimensions.height)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const combinedData = [...data, ...projectedData];
    const x = d3.scaleLinear()
      .domain(d3.extent(combinedData, (d: DataPoint) => d.time) as [number, number])
      .range([0, chartWidth]);

    const allValues: number[] = combinedData.flatMap(d => [d.bpm, d.hrv]);
    const y = d3.scaleLinear()
      .domain([d3.min(allValues)! - 10, d3.max(allValues)! + 10])
      .range([chartHeight, 0]);

    // Add clip path
    svg.append('defs').append('clipPath')
      .attr('id', 'clip')
      .append('rect')
      .attr('width', chartWidth)
      .attr('height', chartHeight);

    const mainGroup = svg.append('g').attr('clip-path', 'url(#clip)');

    // Red points for exceeding threshold
    mainGroup.selectAll('.alert-point')
      .data(data.filter(d => d.bpm > threshold))
      .enter()
      .append('circle')
      .attr('class', 'alert-point')
      .attr('cx', (d: any) => x(d.time))
      .attr('cy', (d: any) => y(d.bpm))
      .attr('r', 4)
      .attr('fill', '#ef4444');

    // Threshold Line
    mainGroup.append('line')
      .attr('x1', 0)
      .attr('y1', y(threshold))
      .attr('x2', chartWidth)
      .attr('y2', y(threshold))
      .attr('stroke', '#ef4444')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '4,4');

    // Baseline
    const baseline = d3.mean(data, (d: any) => d.bpm) || 0;
    mainGroup.append('line')
      .attr('x1', 0)
      .attr('y1', y(baseline))
      .attr('x2', chartWidth)
      .attr('y2', y(baseline))
      .attr('stroke', '#64748b')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '4,4');

    const filteredMarkers = markers.filter(m => visibleMarkerTypes.includes(m.type));

    if (showMarkers && filteredMarkers.length > 0) {
      // Marker bands
      mainGroup.selectAll('.marker-band')
        .data(filteredMarkers.filter(d => d.duration))
        .enter()
        .append('rect')
        .attr('class', 'marker-band')
        .attr('x', d => x(d.time))
        .attr('y', 0)
        .attr('width', d => Math.max(0, x(d.time + (d.duration || 0)) - x(d.time)))
        .attr('height', chartHeight)
        .attr('fill', d => d.type === 'medication' ? '#8b5cf6' : d.type === 'hospitalization' ? '#f43f5e' : '#22c55e')
        .attr('fill-opacity', 0.2);

      // Marker lines
      mainGroup.selectAll('.marker-line')
        .data(filteredMarkers.filter(d => !d.duration))
        .enter()
        .append('line')
        .attr('class', 'marker-line')
        .attr('x1', d => x(d.time))
        .attr('y1', 0)
        .attr('x2', d => x(d.time))
        .attr('y2', chartHeight)
        .attr('stroke', d => d.type === 'medication' ? '#8b5cf6' : d.type === 'hospitalization' ? '#f43f5e' : '#22c55e')
        .attr('stroke-width', 2)
        .attr('stroke-dasharray', '2,2');

      mainGroup.selectAll('.marker-label')
        .data(filteredMarkers)
        .enter()
        .append('text')
        .attr('class', 'marker-label')
        .attr('x', d => x(d.time) + 5)
        .attr('y', 10)
        .attr('font-size', '10px')
        .attr('fill', '#334155')
        .text(d => d.label);
    }

    const xAxis = svg.append('g').attr('transform', `translate(0,${chartHeight})`).call(d3.axisBottom(x).ticks(6));
    svg.append('g').call(d3.axisLeft(y).ticks(5));

    const line = d3.line<DataPoint>()
      .x(d => x(d.time))
      .y(d => y(d.bpm));

    const path = mainGroup.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#e11d48') // Rose-600
      .attr('stroke-width', 2)
      .attr('d', line as any);

    // 7-day Rolling Average Line
    const rollingAverageData = data.map((d) => {
        const window = data.filter(p => p.time <= d.time && p.time > d.time - 7);
        const avgBpm = d3.mean(window, (p: any) => p.bpm) || 0;
        return { time: d.time, bpm: avgBpm, hrv: d.hrv };
    });

    const rollingLine = d3.line<DataPoint>()
      .x(d => x(d.time))
      .y(d => y(d.bpm));

    const rollingPath = mainGroup.append('path')
      .datum(rollingAverageData)
      .attr('fill', 'none')
      .attr('stroke', '#10b981') // Emerald-500
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '6,6')
      .attr('d', rollingLine as any);

    // Projected Line
    let projectedPath: any;
    if (projectedData.length > 0) {
        const projectedLine = d3.line<DataPoint>()
          .x(d => x(d.time))
          .y(d => y(d.bpm));

        projectedPath = mainGroup.append('path')
          .datum(projectedData)
          .attr('fill', 'none')
          .attr('stroke', '#f59e0b') // Amber-500
          .attr('stroke-width', 2)
          .attr('stroke-dasharray', '4,4')
          .attr('d', projectedLine as any);
    }

    const hrvLine = d3.line<DataPoint>()
      .x(d => x(d.time))
      .y(d => y(d.hrv));

    const hrvPath = mainGroup.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#0ea5e9') // Sky-500
      .attr('stroke-width', 2)
      .attr('d', hrvLine as any);

    // Interaction layer
    svg.append('rect')
      .attr('width', chartWidth)
      .attr('height', chartHeight)
      .attr('fill', 'none')
      .attr('pointer-events', 'all')
      .on('click', (event) => {
        if (!onAddNote) return;
        const [xPos] = d3.pointer(event);
        const time = x.invert(xPos);
        onAddNote(time);
      })
      .on('dblclick', (event) => {
        if (!onAddMarker) return;
        const [xPos] = d3.pointer(event);
        const time = x.invert(xPos);
        const label = prompt('Enter marker label:');
        if (label) {
          const type = Math.random() > 0.5 ? 'medication' : 'exercise'; // Simple toggle for now
          onAddMarker({ time, type, label });
        }
      });

    // Brush
    const brush = d3.brushX()
      .extent([[0, 0], [chartWidth, chartHeight]])
      .on('end', (event) => {
        const selection = event.selection;
        if (selection) {
            const [x0, x1] = selection.map(x.invert, x);
            x.domain([x0, x1]);
            xAxis.call(d3.axisBottom(x).ticks(6) as any);
            path.attr('d', line.x(d => x(d.time)) as any);
            hrvPath.attr('d', hrvLine.x(d => x(d.time)) as any);
            rollingPath.attr('d', rollingLine.x(d => x(d.time)) as any);
            if (projectedPath) projectedPath.attr('d', (d3.line<DataPoint>().x(d => x(d.time)).y(d => y(d.bpm))) as any);
        } else {
            // Reset
            x.domain(d3.extent(combinedData, (d: DataPoint) => d.time) as [number, number]);
            xAxis.call(d3.axisBottom(x).ticks(6) as any);
            path.attr('d', line.x(d => x(d.time)) as any);
            hrvPath.attr('d', hrvLine.x(d => x(d.time)) as any);
            rollingPath.attr('d', rollingLine.x(d => x(d.time)) as any);
            if (projectedPath) projectedPath.attr('d', (d3.line<DataPoint>().x(d => x(d.time)).y(d => y(d.bpm))) as any);
        }
      });
      
    svg.append('g').call(brush);

  }, [data, projectedData, dimensions, threshold, markers, showMarkers]);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-xs text-slate-600">
        <label>Threshold:</label>
        <input 
            type="range" 
            min={40} 
            max={200} 
            value={threshold} 
            onChange={(e) => setThreshold(Number(e.target.value))} 
            className="w-full"
        />
        <span className="w-12 text-right">{threshold} BPM</span>
      </div>
      <div ref={chartRef} className="w-full h-full" />
    </div>
  );
};
