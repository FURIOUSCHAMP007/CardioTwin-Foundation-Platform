import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Download } from 'lucide-react';

interface HrvDistributionHistogramProps {
    data: { time: number; bpm: number; hrv: number }[];
    onAddMarker?: (range: string) => void;
}

export const HrvDistributionHistogram: React.FC<HrvDistributionHistogramProps> = ({ data, onAddMarker }) => {
    // Transform data into a histogram: bins of HRV ranges
    const histogramData = useMemo(() => {
        const bins = [0, 20, 40, 60, 80, 100];
        const hist = bins.slice(0, -1).map(min => ({ range: `${min}-${min + 20}`, count: 0 }));
        data.forEach(item => {
            const binIndex = Math.floor(item.hrv / 20);
            if (binIndex >= 0 && binIndex < hist.length) {
                hist[binIndex].count++;
            }
        });
        return hist;
    }, [data]);

    const handleDownload = () => {
        const dataStr = JSON.stringify(histogramData, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'hrv_histogram_data.json';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
                <h5 className="text-xs font-bold text-slate-900 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-purple-600" />
                    24h HRV Distribution Histogram
                </h5>
                <button
                    onClick={handleDownload}
                    className="p-1 rounded text-slate-500 hover:bg-slate-100 hover:text-purple-600 transition"
                    title="Download Data"
                >
                    <Download className="w-4 h-4" />
                </button>
            </div>
            <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={histogramData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="range" fontSize={10} />
                        <YAxis fontSize={10} />
                        <Tooltip />
                        <Bar 
                          dataKey="count" 
                          fill="#9333ea" 
                          onClick={(data: any) => onAddMarker?.(data.range)}
                          className="cursor-pointer"
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};
