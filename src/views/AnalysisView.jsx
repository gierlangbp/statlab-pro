import { useState, useMemo, useEffect } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
    BarController,
    LineController,
    ScatterController
} from 'chart.js';
import { Bar, Scatter } from 'react-chartjs-2';
import { calculateDescriptiveStats, calculateKMeans, calculateCorrelation } from '../utils/stats';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    BarController,
    LineController,
    ScatterController,
    Title,
    Tooltip,
    Legend,
    Filler
);

export default function AnalysisView({ data }) {
    const [selectedColumn, setSelectedColumn] = useState('');
    const [groupColumn, setGroupColumn] = useState('');
    const [scatterX, setScatterX] = useState('');
    const [scatterY, setScatterY] = useState('');
    const [binCount, setBinCount] = useState(10);
    const [clusterCount, setClusterCount] = useState(3);
    const [activeTab, setActiveTab] = useState('univariate'); // univariate | bivariate

    const numericColumns = useMemo(() => {
        if (!data) return [];
        return data.headers.filter(h => data.types[h] === 'NUMBER');
    }, [data]);

    const categoryColumns = useMemo(() => {
        if (!data) return [];
        return data.headers.filter(h => data.types[h] === 'CATEGORY' || data.types[h] === 'STRING');
    }, [data]);

    useEffect(() => {
        if (numericColumns.length > 0) {
            if (!selectedColumn) setSelectedColumn(numericColumns[0]);
            if (!scatterX) setScatterX(numericColumns[0]);
            if (!scatterY) setScatterY(numericColumns[1] || numericColumns[0]);
        }
    }, [numericColumns]);

    // Calculate stats for each group (or just 'All' if no group selected)
    const stats = useMemo(() => {
        if (!selectedColumn || !data) return [];

        const results = [];

        if (!groupColumn) {
            // No grouping
            const values = data.rows.map(r => r[selectedColumn]).filter(v => v !== null && !isNaN(v));
            if (values.length > 0) {
                const s = calculateDescriptiveStats(values);
                results.push({ ...s, group: 'All' });
            }
        } else {
            // Grouping enabled
            const groups = {};
            data.rows.forEach(r => {
                const gVal = r[groupColumn] || 'Unknown';
                if (!groups[gVal]) groups[gVal] = [];
                const val = r[selectedColumn];
                if (val !== null && !isNaN(val)) groups[gVal].push(val);
            });

            Object.keys(groups).sort().forEach(gVal => {
                if (groups[gVal].length > 0) {
                    const s = calculateDescriptiveStats(groups[gVal]);
                    results.push({ ...s, group: gVal });
                }
            });
        }

        return results;
    }, [data, selectedColumn, groupColumn]);

    const overallStats = useMemo(() => {
        if (!selectedColumn || !data) return null;
        const values = data.rows.map(r => r[selectedColumn]).filter(v => v !== null && !isNaN(v));
        return calculateDescriptiveStats(values);
    }, [data, selectedColumn]);

    // Percentile logic
    const [percentileGroup, setPercentileGroup] = useState('');

    const percentileStats = useMemo(() => {
        if (!selectedColumn || !data) return [];

        if (!percentileGroup) {
            return overallStats ? [{ ...overallStats, group: 'Overall' }] : [];
        }

        const results = [];
        const groups = {};
        data.rows.forEach(r => {
            const gVal = r[percentileGroup] || 'Unknown';
            if (!groups[gVal]) groups[gVal] = [];
            const val = r[selectedColumn];
            if (val !== null && !isNaN(val)) groups[gVal].push(val);
        });

        Object.keys(groups).sort().forEach(gVal => {
            if (groups[gVal].length > 0) {
                const s = calculateDescriptiveStats(groups[gVal]);
                results.push({ ...s, group: gVal });
            }
        });
        return results;
    }, [data, selectedColumn, percentileGroup, overallStats]);

    const histogramData = useMemo(() => {
        // Histogram always shows OVERALL distribution for consistency with the main variable, 
        // to avoid visual clutter of stacked/multiple histograms for now unless requested.
        // Wait, if grouping is active, user might expect histogram to reflect that. 
        // For simple MVP let's keep histogram as 'Overall' distribution of selected variable, 
        // or maybe toggle? User didn't specify. I'll stick to Overall for the chart to be safe/clean.
        if (!overallStats || !data) return null;

        const values = data.rows.map(r => r[selectedColumn]).filter(v => v !== null && !isNaN(v));

        // Create bins
        const min = overallStats.min;
        const max = overallStats.max;
        const step = (max - min) / binCount;
        const bins = new Array(binCount).fill(0);
        const labels = new Array(binCount).fill('');

        for (let i = 0; i < binCount; i++) {
            const binStart = min + (i * step);
            const binEnd = min + ((i + 1) * step);
            labels[i] = `${binStart.toFixed(1)} - ${binEnd.toFixed(1)}`;
        }

        values.forEach(v => {
            let binIdx = Math.floor((v - min) / step);
            if (binIdx >= binCount) binIdx = binCount - 1;
            if (binIdx < 0) binIdx = 0;
            bins[binIdx]++;
        });

        return {
            labels,
            datasets: [{
                label: 'Frequency',
                data: bins,
                backgroundColor: 'rgba(19, 127, 236, 0.6)',
                borderColor: '#137fec',
                borderWidth: 1,
                borderRadius: 4
            }]
        };
    }, [overallStats, binCount, data, selectedColumn]);

    const scatterData = useMemo(() => {
        if (!scatterX || !scatterY || !data) return null;
        const points = data.rows.map(r => ({ x: r[scatterX], y: r[scatterY] })).filter(p => !isNaN(p.x) && !isNaN(p.y));

        // Clustering
        const rawPoints = points.map(p => [p.x, p.y]);
        const clusters = calculateKMeans(rawPoints, clusterCount);

        const datasets = [];
        const colors = ['#137fec', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

        for (let k = 0; k < clusterCount; k++) {
            datasets.push({
                type: 'scatter',
                label: `Cluster ${k + 1}`,
                data: clusters.filter(c => c.cluster === k),
                backgroundColor: colors[k % colors.length],
                pointRadius: 6,
                pointHoverRadius: 8
            });
        }

        // Quadrant Lines (Mean X and Mean Y)
        const xValues = points.map(p => p.x);
        const yValues = points.map(p => p.y);

        if (xValues.length > 0) {
            const minX = Math.min(...xValues);
            const maxX = Math.max(...xValues);
            const minY = Math.min(...yValues);
            const maxY = Math.max(...yValues);
            const meanX = xValues.reduce((a, b) => a + b, 0) / xValues.length;
            const meanY = yValues.reduce((a, b) => a + b, 0) / yValues.length;

            datasets.push({
                type: 'line',
                label: 'Mean X',
                data: [{ x: meanX, y: minY }, { x: meanX, y: maxY }],
                borderColor: 'rgba(255, 255, 255, 0.5)',
                borderWidth: 2,
                borderDash: [5, 5],
                pointRadius: 0,
                order: 99
            });

            datasets.push({
                type: 'line',
                label: 'Mean Y',
                data: [{ x: minX, y: meanY }, { x: maxX, y: meanY }],
                borderColor: 'rgba(255, 255, 255, 0.5)',
                borderWidth: 2,
                borderDash: [5, 5],
                pointRadius: 0,
                order: 99
            });
        }

        return { datasets };
    }, [data, scatterX, scatterY, clusterCount]);

    if (!data) return null;

    // Safe formatter helper
    const formatValue = (val, decimals = 3) => {
        if (val === undefined || val === null || isNaN(val)) return 'N/A';
        const num = Number(val);
        if (num === 0) return '0';
        // Use scientific notation for very small numbers (absolute value < 0.001) but not 0
        if (Math.abs(num) < 0.001) {
            return num.toExponential(decimals);
        }
        return num.toFixed(decimals);
    };

    return (
        <div className="space-y-8 animate-fade-in pb-20">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black tracking-tight text-white mb-2">Statistical Analysis</h2>
                    <p className="text-text-secondary">Explore descriptive stats and visualizations.</p>
                </div>

                <div className="flex bg-surface-dark rounded-lg p-1 border border-surface-dark-hover overflow-x-auto">
                    <button
                        onClick={() => setActiveTab('univariate')}
                        className={`px-4 py-2 rounded-md text-sm font-bold transition-all whitespace-nowrap ${activeTab === 'univariate' ? 'bg-primary text-white shadow-lg' : 'text-text-secondary hover:text-white'}`}
                    >
                        Univariate
                    </button>
                    <button
                        onClick={() => setActiveTab('bivariate')}
                        className={`px-4 py-2 rounded-md text-sm font-bold transition-all whitespace-nowrap ${activeTab === 'bivariate' ? 'bg-primary text-white shadow-lg' : 'text-text-secondary hover:text-white'}`}
                    >
                        Clustering
                    </button>
                    <button
                        onClick={() => setActiveTab('correlation')}
                        className={`px-4 py-2 rounded-md text-sm font-bold transition-all whitespace-nowrap ${activeTab === 'correlation' ? 'bg-primary text-white shadow-lg' : 'text-text-secondary hover:text-white'}`}
                    >
                        Correlation
                    </button>
                </div>
            </div>

            {activeTab === 'univariate' && (
                <div className="space-y-6">
                    {/* Controls */}
                    <div className="bg-surface-dark p-4 rounded-xl border border-surface-dark-hover flex items-center gap-4 flex-wrap">
                        <div className="flex flex-col">
                            <label className="text-xs text-text-secondary font-bold uppercase mb-1">Variable (Numeric)</label>
                            <select
                                value={selectedColumn}
                                onChange={(e) => setSelectedColumn(e.target.value)}
                                className="bg-background-dark border border-surface-dark-hover text-white rounded-lg px-3 py-2 text-sm focus:ring-primary focus:border-primary"
                            >
                                {numericColumns.map(col => <option key={col} value={col}>{col}</option>)}
                            </select>
                        </div>

                        <div className="flex flex-col">
                            <label className="text-xs text-text-secondary font-bold uppercase mb-1">Group By (Category)</label>
                            <select
                                value={groupColumn}
                                onChange={(e) => setGroupColumn(e.target.value)}
                                className="bg-background-dark border border-surface-dark-hover text-white rounded-lg px-3 py-2 text-sm focus:ring-primary focus:border-primary"
                            >
                                <option value="">None (All Data)</option>
                                {categoryColumns.map(col => <option key={col} value={col}>{col}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Stats Cards (Aggregated / Total) */}
                    {stats && stats.length > 0 && (
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            {/* Show stats for the FIRST group usually 'All' or the first category, 
                                 but for cards it makes sense to show the 'All' equivalent or just hide if grouped? 
                                 Let's calculate an 'Overall' stat object for the cards regardless of grouping 
                             */}
                            <StatCard label="Mean (Overall)" value={formatValue(overallStats?.mean, 2)} icon="functions" />
                            <StatCard label="Median (Overall)" value={formatValue(overallStats?.median, 2)} icon="leaderboard" />
                            <StatCard label="Std Dev (Overall)" value={formatValue(overallStats?.sd, 2)} icon="stacked_line_chart" />
                            <StatCard label="Sample Size" value={overallStats ? overallStats.n : 'N/A'} icon="person" />
                        </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Histogram */}
                        <div className="bg-surface-dark p-6 rounded-xl border border-surface-dark-hover">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-bold text-white">Histogram</h3>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-text-secondary">Bins: {binCount}</span>
                                    <input
                                        type="range" min="5" max="50" value={binCount}
                                        onChange={(e) => setBinCount(Number(e.target.value))}
                                        className="w-24 accent-primary"
                                    />
                                </div>
                            </div>
                            <div className="h-64">
                                {histogramData && <Bar data={histogramData} options={{ responsive: true, plugins: { legend: { display: false } }, maintainAspectRatio: false, scales: { x: { ticks: { color: '#9dabb9', display: false } }, y: { ticks: { color: '#9dabb9' }, grid: { color: '#3b4754' } } } }} />}
                            </div>
                        </div>

                        {/* Box Plot / Percentiles */}
                        <div className="bg-surface-dark p-6 rounded-xl border border-surface-dark-hover">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-bold text-white">Percentile Analysis</h3>
                                <select
                                    value={percentileGroup}
                                    onChange={(e) => setPercentileGroup(e.target.value)}
                                    className="bg-background-dark border border-surface-dark-hover text-text-secondary text-xs rounded px-2 py-1 focus:ring-primary focus:border-primary"
                                >
                                    <option value="">Overall</option>
                                    <optgroup label="Group By">
                                        {categoryColumns.map(col => <option key={col} value={col}>{col}</option>)}
                                    </optgroup>
                                </select>
                            </div>

                            <div className="space-y-8">
                                {percentileStats.map((stat, idx) => (
                                    <div key={idx} className="animate-fade-in">
                                        {percentileGroup && <p className="text-sm font-bold text-primary mb-2">{stat.group}</p>}
                                        <PercentileBar stats={stat} />
                                    </div>
                                ))}
                            </div>

                            {/* Copyable Table */}
                            <div className="mt-8 border-t border-surface-dark-hover pt-6">
                                <h4 className="text-sm font-bold text-text-secondary uppercase mb-4">Summary Table</h4>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm text-left text-text-secondary">
                                        <thead className="text-xs uppercase bg-background-dark text-white">
                                            <tr>
                                                <th className="px-4 py-2 rounded-l-lg">Category</th>
                                                <th className="px-4 py-2">Min</th>
                                                <th className="px-4 py-2">Q1 (25%)</th>
                                                <th className="px-4 py-2">Median (50%)</th>
                                                <th className="px-4 py-2">Q3 (75%)</th>
                                                <th className="px-4 py-2 rounded-r-lg">Max</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-surface-dark-hover">
                                            {percentileStats.map((stat, idx) => (
                                                <tr key={idx} className="hover:bg-surface-dark/50">
                                                    <td className="px-4 py-3 font-medium text-white">{stat.group || 'Overall'}</td>
                                                    <td className="px-4 py-3 font-mono">{stat.min.toFixed(2)}</td>
                                                    <td className="px-4 py-3 font-mono">{stat.quartiles.q1.toFixed(2)}</td>
                                                    <td className="px-4 py-3 font-mono font-bold text-primary">{stat.median.toFixed(2)}</td>
                                                    <td className="px-4 py-3 font-mono">{stat.quartiles.q3.toFixed(2)}</td>
                                                    <td className="px-4 py-3 font-mono">{stat.max.toFixed(2)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Detailed Stats Table */}
                    {stats && (
                        <div className="bg-surface-dark rounded-xl border border-surface-dark-hover overflow-x-auto">
                            <h3 className="text-lg font-bold text-white p-6 border-b border-surface-dark-hover">Descriptive Statistics</h3>
                            <table className="w-full text-sm text-left text-text-secondary whitespace-nowrap">
                                <thead className="text-xs uppercase bg-background-dark text-white">
                                    <tr>
                                        <th className="px-6 py-3">Group</th>
                                        <th className="px-6 py-3">Variable</th>
                                        <th className="px-6 py-3">N</th>
                                        <th className="px-6 py-3">Mean</th>
                                        <th className="px-6 py-3">Median</th>
                                        <th className="px-6 py-3">Mode</th>
                                        <th className="px-6 py-3">SD</th>
                                        <th className="px-6 py-3">SE</th>
                                        <th className="px-6 py-3">Min</th>
                                        <th className="px-6 py-3">Max</th>
                                        <th className="px-6 py-3">Range</th>
                                        <th className="px-6 py-3">Skew</th>
                                        <th className="px-6 py-3">Kurt</th>
                                        <th className="px-6 py-3">CI (95%)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-surface-dark-hover">
                                    {stats.map((row, idx) => (
                                        <tr key={idx} className="hover:bg-surface-dark/50">
                                            <td className="px-6 py-4 font-medium text-white">{row.group}</td>
                                            <td className="px-6 py-4 font-bold text-primary">{selectedColumn}</td>
                                            <td className="px-6 py-4 font-mono">{formatValue(row.n, 0)}</td>
                                            <td className="px-6 py-4 font-mono">{formatValue(row.mean)}</td>
                                            <td className="px-6 py-4 font-mono">{formatValue(row.median)}</td>
                                            <td className="px-6 py-4 font-mono">{row.mode && !isNaN(row.mode) ? row.mode.toLocaleString() : 'N/A'}</td>
                                            <td className="px-6 py-4 font-mono">{formatValue(row.sd)}</td>
                                            <td className="px-6 py-4 font-mono">{formatValue(row.se)}</td>
                                            <td className="px-6 py-4 font-mono">{formatValue(row.min)}</td>
                                            <td className="px-6 py-4 font-mono">{formatValue(row.max)}</td>
                                            <td className="px-6 py-4 font-mono">{formatValue(row.range)}</td>
                                            <td className="px-6 py-4 font-mono">{formatValue(row.skewness)}</td>
                                            <td className="px-6 py-4 font-mono">{formatValue(row.kurtosis)}</td>
                                            <td className="px-6 py-4 font-mono">
                                                {row.ci && !isNaN(row.ci.lower) ? `[${row.ci.lower.toFixed(2)}, ${row.ci.upper.toFixed(2)}]` : 'N/A'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'bivariate' && (
                <div className="space-y-6">
                    {/* Bivariate Controls & Chart (unchanged) */}
                    <div className="bg-surface-dark p-4 rounded-xl border border-surface-dark-hover flex flex-wrap items-center gap-4">
                        <div className="flex flex-col">
                            <label className="text-xs text-text-secondary font-bold uppercase mb-1">X Axis</label>
                            <select
                                value={scatterX}
                                onChange={(e) => setScatterX(e.target.value)}
                                className="bg-background-dark border border-surface-dark-hover text-white rounded-lg px-3 py-2 text-sm focus:ring-primary focus:border-primary"
                            >
                                {numericColumns.map(col => <option key={col} value={col}>{col}</option>)}
                            </select>
                        </div>
                        <div className="flex flex-col">
                            <label className="text-xs text-text-secondary font-bold uppercase mb-1">Y Axis</label>
                            <select
                                value={scatterY}
                                onChange={(e) => setScatterY(e.target.value)}
                                className="bg-background-dark border border-surface-dark-hover text-white rounded-lg px-3 py-2 text-sm focus:ring-primary focus:border-primary"
                            >
                                {numericColumns.map(col => <option key={col} value={col}>{col}</option>)}
                            </select>
                        </div>
                        <div className="flex flex-col">
                            <label className="text-xs text-text-secondary font-bold uppercase mb-1">Clusters (K)</label>
                            <input
                                type="number" min="1" max="5" value={clusterCount}
                                onChange={(e) => setClusterCount(Number(e.target.value))}
                                className="bg-background-dark border border-surface-dark-hover text-white rounded-lg px-3 py-2 text-sm focus:ring-primary focus:border-primary w-20"
                            />
                        </div>
                    </div>
                    <div className="bg-surface-dark p-6 rounded-xl border border-surface-dark-hover h-[500px]">
                        {scatterData && <Scatter data={scatterData} options={{ responsive: true, maintainAspectRatio: false, scales: { x: { grid: { color: '#3b4754' }, title: { display: true, text: scatterX, color: '#9dabb9' }, ticks: { color: '#9dabb9' } }, y: { grid: { color: '#3b4754' }, title: { display: true, text: scatterY, color: '#9dabb9' }, ticks: { color: '#9dabb9' } } }, plugins: { legend: { labels: { color: '#9dabb9' } } } }} />}
                    </div>
                </div>
            )}

            {activeTab === 'correlation' && (
                <CorrelationView data={data} numericColumns={numericColumns} formatValue={formatValue} />
            )}
        </div>

    );
}



function CorrelationView({ data, numericColumns, formatValue }) {
    const [scatterX, setScatterX] = useState('');
    const [scatterY, setScatterY] = useState('');

    useEffect(() => {
        if (numericColumns.length > 0) {
            if (!scatterX) setScatterX(numericColumns[0]);
            if (!scatterY) setScatterY(numericColumns[1] || numericColumns[0]);
        }
    }, [numericColumns]);

    const corrStats = useMemo(() => {
        if (!data || !scatterX || !scatterY) return null;
        const x = [], y = [];
        data.rows.forEach(r => {
            const xv = r[scatterX], yv = r[scatterY];
            if (xv !== null && yv !== null && !isNaN(xv) && !isNaN(yv)) {
                x.push(xv); y.push(yv);
            }
        });
        return calculateCorrelation(x, y);
    }, [data, scatterX, scatterY]);

    const corrChartData = useMemo(() => {
        if (!corrStats || !data) return null;
        const pts = [];
        data.rows.forEach(r => {
            const xv = r[scatterX], yv = r[scatterY];
            if (xv !== null && yv !== null && !isNaN(xv) && !isNaN(yv)) {
                pts.push({ x: xv, y: yv });
            }
        });
        // Generate trendline points (min X and max X)
        const xVals = pts.map(p => p.x);
        const minX = Math.min(...xVals);
        const maxX = Math.max(...xVals);

        // Safeguard against infinite bounds
        if (!isFinite(minX) || !isFinite(maxX)) return null;

        const y1 = (corrStats.equation.m * minX) + corrStats.equation.b;
        const y2 = (corrStats.equation.m * maxX) + corrStats.equation.b;

        return {
            datasets: [
                {
                    type: 'scatter',
                    label: 'Data Points',
                    data: pts,
                    backgroundColor: '#137fec',
                    pointRadius: 4
                },
                {
                    type: 'line',
                    label: `Trendline (y=${corrStats.equation.m.toFixed(2)}x + ${corrStats.equation.b.toFixed(2)})`,
                    data: [{ x: minX, y: y1 }, { x: maxX, y: y2 }],
                    borderColor: '#ec137f',
                    borderWidth: 2,
                    pointRadius: 0
                }
            ]
        }
    }, [corrStats, data, scatterX, scatterY]);

    return (
        <div className="space-y-6">
            <div className="bg-surface-dark p-4 rounded-xl border border-surface-dark-hover flex items-center gap-4 flex-wrap">
                <div className="flex flex-col">
                    <label className="text-xs text-text-secondary font-bold uppercase mb-1">Independent (X)</label>
                    <select
                        value={scatterX}
                        onChange={(e) => setScatterX(e.target.value)}
                        className="bg-background-dark border border-surface-dark-hover text-white rounded-lg px-3 py-2 text-sm focus:ring-primary focus:border-primary"
                    >
                        {numericColumns.map(col => <option key={col} value={col}>{col}</option>)}
                    </select>
                </div>
                <div className="flex flex-col">
                    <label className="text-xs text-text-secondary font-bold uppercase mb-1">Dependent (Y)</label>
                    <select
                        value={scatterY}
                        onChange={(e) => setScatterY(e.target.value)}
                        className="bg-background-dark border border-surface-dark-hover text-white rounded-lg px-3 py-2 text-sm focus:ring-primary focus:border-primary"
                    >
                        {numericColumns.map(col => <option key={col} value={col}>{col}</option>)}
                    </select>
                </div>
            </div>

            {corrStats && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard label="Pearson Correlation (r)" value={formatValue(corrStats.r, 3)} icon="linear_scale" />
                    <StatCard label="R² (Coeff. Det.)" value={formatValue(corrStats.rSquared, 3)} icon="percent" />
                    <StatCard label="P-Value" value={formatValue(corrStats.pValue, 4)} icon="priority_high" />
                    <StatCard label="Slope (m)" value={formatValue(corrStats.equation.m, 3)} icon="trending_up" />
                </div>
            )}

            <div className="bg-surface-dark p-6 rounded-xl border border-surface-dark-hover h-[500px]">
                {corrChartData ?
                    <Scatter
                        data={corrChartData}
                        options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            scales: {
                                x: { grid: { color: '#3b4754' }, title: { display: true, text: scatterX, color: '#9dabb9' }, ticks: { color: '#9dabb9' } },
                                y: { grid: { color: '#3b4754' }, title: { display: true, text: scatterY, color: '#9dabb9' }, ticks: { color: '#9dabb9' } }
                            },
                            plugins: { legend: { labels: { color: '#9dabb9' } } }
                        }}
                    />
                    : <div className="h-full flex items-center justify-center text-text-secondary">Insufficient Data</div>}
            </div>
        </div>
    );
}

function StatCard({ label, value, icon }) {
    return (
        <div className="bg-surface-dark p-4 rounded-xl border border-surface-dark-hover flex items-start justify-between group hover:border-primary/50 transition-colors">
            <div>
                <p className="text-xs font-bold text-text-secondary uppercase mb-1">{label}</p>
                <p className="text-2xl font-black text-white">{value}</p>
            </div>
            <div className="bg-surface-dark-hover p-2 rounded-lg text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                <span className="material-symbols-outlined">{icon}</span>
            </div>
        </div>
    )
}

function PercentileBar({ stats }) {
    if (!stats) return null;
    return (
        <div className="space-y-6">
            <div className="relative h-16 w-full mt-2">
                <div className="absolute top-1/2 left-0 w-full h-1 bg-surface-dark-hover -translate-y-1/2 rounded-full"></div>
                <div
                    className="absolute top-1/2 h-8 bg-primary/30 border-2 border-primary -translate-y-1/2 rounded"
                    style={{
                        left: `${((stats.quartiles.q1 - stats.min) / stats.range) * 100}%`,
                        width: `${((stats.quartiles.q3 - stats.quartiles.q1) / stats.range) * 100}%`
                    }}
                >
                    <div
                        className="absolute top-0 bottom-0 w-0.5 bg-white left-0"
                        style={{ left: `${((stats.median - stats.quartiles.q1) / (stats.quartiles.q3 - stats.quartiles.q1)) * 100}%` }}
                    ></div>
                </div>
                <div className="absolute top-10 w-full text-xs text-text-secondary flex justify-between font-mono">
                    <span>Min: {stats.min.toFixed(1)}</span>
                    <span>Max: {stats.max.toFixed(1)}</span>
                    <span className="absolute left-1/2 -translate-x-1/2 text-white font-bold">{stats.median.toFixed(2)}</span>
                </div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-background-dark p-1 rounded"> <span className="text-text-secondary">Q1:</span> <span className="font-bold text-white ml-1">{stats.quartiles.q1.toFixed(2)}</span> </div>
                <div className="bg-background-dark p-1 rounded"> <span className="text-text-secondary">Q3:</span> <span className="font-bold text-white ml-1">{stats.quartiles.q3.toFixed(2)}</span> </div>
                <div className="bg-background-dark p-1 rounded"> <span className="text-text-secondary">N:</span> <span className="font-bold text-white ml-1">{stats.n}</span> </div>
            </div>
        </div>
    );
}
