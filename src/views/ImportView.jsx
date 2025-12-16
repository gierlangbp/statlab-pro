import { useState, useCallback, useEffect } from 'react';
import { parseCSV } from '../utils/csvParser';

export default function ImportView({ onDataLoaded, currentData, onProceed }) {
    const [isDragging, setIsDragging] = useState(false);
    const [isParsing, setIsParsing] = useState(false);
    const [error, setError] = useState(null);

    // Use local state for file info only if not provided by currentData
    const [localFileInfo, setLocalFileInfo] = useState(null);

    // Derived file info
    const fileInfo = currentData ? {
        name: currentData.fileName || 'Imported Data',
        size: currentData.fileSize ? (currentData.fileSize / 1024 / 1024).toFixed(2) + ' MB' : 'Unknown size',
        rowCount: currentData.rows.length,
        colCount: currentData.headers.length
    } : localFileInfo;

    const handleFile = async (file) => {
        setIsParsing(true);
        setError(null);
        try {
            const result = await parseCSV(file);
            // We don't need to set local file info anymore as it will be derived from the result passed back via props
            // But for immediate feedback if parent doesn't update immediately (it should though):
            setLocalFileInfo({
                name: file.name,
                size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
                rowCount: result.rows.length,
                colCount: result.headers.length
            });
            onDataLoaded(result);
        } catch (err) {
            setError("Failed to parse CSV file: " + err.message);
        } finally {
            setIsParsing(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const files = e.dataTransfer.files;
        if (files && files[0]) {
            handleFile(files[0]);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-black tracking-tight text-white mb-2">Import Dataset</h2>
                    <p className="text-text-secondary">Configure your raw data before starting the statistical analysis.</p>
                </div>
            </div>

            {/* Upload Section - Hide if data exists to clean up UI, or keep as 'Reload' option? 
          User said "go back to data", implies they want to see the data table. 
          Let's make sure the table renders.
      */}
            {!currentData && (
                <section>
                    <div
                        className={`rounded-xl border-2 border-dashed ${isDragging ? 'border-primary bg-primary/10' : 'border-surface-dark-hover bg-background-dark/50'} hover:bg-surface-dark/30 transition-all cursor-pointer group relative overflow-hidden`}
                        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={handleDrop}
                    >
                        <input
                            type="file"
                            accept=".csv,.txt"
                            onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])}
                            className="absolute inset-0 opacity-0 z-10 cursor-pointer"
                        />

                        <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                            <div className={`size-16 rounded-full bg-surface-dark flex items-center justify-center mb-4 ${isParsing ? 'animate-pulse' : 'group-hover:scale-110'} transition-transform duration-300`}>
                                <span className="material-symbols-outlined text-primary text-3xl">
                                    {isParsing ? 'hourglass_top' : 'cloud_upload'}
                                </span>
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">
                                {isParsing ? 'Processing...' : 'Upload CSV Data'}
                            </h3>
                            <p className="text-text-secondary max-w-md mb-6">Drag & drop your file here, or browse your computer. <br /> Supported formats: .CSV (Max 50MB)</p>
                            <span className="px-6 py-2.5 bg-primary hover:bg-blue-600 text-white font-bold rounded-lg text-sm transition-colors shadow-lg shadow-primary/20">
                                Browse Files
                            </span>
                        </div>
                    </div>

                    {error && (
                        <div className="mt-4 bg-red-500/10 border border-red-500/20 p-4 rounded-lg text-red-500 text-sm font-bold">
                            {error}
                        </div>
                    )}
                </section>
            )}

            {/* Loaded File Info / Actions */}
            {currentData && fileInfo && (
                <div className="flex justify-between items-center bg-surface-dark p-4 rounded-lg border border-surface-dark-hover">
                    <div className="flex items-center gap-3">
                        <div className="bg-green-500/20 p-2 rounded text-green-500">
                            <span className="material-symbols-outlined">description</span>
                        </div>
                        <div>
                            <p className="text-white font-bold text-sm">{fileInfo.name}</p>
                            <p className="text-text-secondary text-xs">{fileInfo.size} • {fileInfo.rowCount} rows</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => onDataLoaded(null)}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg text-text-secondary hover:bg-red-500/10 hover:text-red-500 transition-colors text-sm font-bold"
                        >
                            <span className="material-symbols-outlined text-sm">delete</span>
                            Clear Data
                        </button>
                        <button class="relative"
                            onClick={() => document.getElementById('reupload-input').click()}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg text-primary hover:bg-primary/10 transition-colors text-sm font-bold"
                        >
                            <span className="material-symbols-outlined text-sm">upload_file</span>
                            Import New
                            <input
                                id="reupload-input"
                                type="file"
                                accept=".csv,.txt"
                                onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])}
                                className="hidden"
                            />
                        </button>
                    </div>
                </div>
            )}

            {/* Preview Section */}
            {currentData && fileInfo && (
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[600px]">
                    {/* Summary Panel */}
                    <div className="lg:col-span-4 space-y-6">
                        <div className="bg-surface-dark rounded-xl p-5 border border-surface-dark-hover">
                            <h3 className="text-lg font-bold text-white mb-4">Dataset Summary</h3>
                            <div className="space-y-4">
                                <div className="flex justify-between">
                                    <span className="text-text-secondary">Rows</span>
                                    <span className="text-white font-mono">{fileInfo.rowCount.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-text-secondary">Columns</span>
                                    <span className="text-white font-mono">{fileInfo.colCount}</span>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={onProceed}
                            className="w-full py-3 bg-primary hover:bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2"
                        >
                            <span>Start Analysis</span>
                            <span className="material-symbols-outlined text-sm">arrow_forward</span>
                        </button>
                    </div>

                    {/* Table */}
                    <div className="lg:col-span-8 flex flex-col h-full overflow-hidden bg-surface-dark rounded-xl border border-surface-dark-hover">
                        <div className="p-4 border-b border-surface-dark-hover flex justify-between items-center bg-surface-dark shrink-0">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">Data Preview</h3>
                            <span className="text-xs bg-background-dark text-text-secondary px-2 py-1 rounded">First 100 rows</span>
                        </div>
                        <div className="overflow-auto flex-1 bg-background-dark">
                            <table className="w-full text-sm text-left text-text-secondary">
                                <thead className="text-xs uppercase bg-surface-dark text-text-secondary sticky top-0 z-10">
                                    <tr>
                                        {currentData.headers.map(header => (
                                            <th key={header} className="px-6 py-4 min-w-[140px] border-b border-surface-dark-hover bg-surface-dark">
                                                <div className="flex flex-col gap-2">
                                                    <span className="font-bold text-white tracking-wider">{header}</span>
                                                    <span className="text-[10px] px-2 py-0.5 rounded bg-surface-dark-hover w-fit">
                                                        {currentData.types[header]}
                                                    </span>
                                                </div>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-surface-dark-hover">
                                    {currentData.rows.slice(0, 100).map((row, idx) => (
                                        <tr key={idx} className="hover:bg-surface-dark/50 transition-colors">
                                            {currentData.headers.map(header => (
                                                <td key={header} className="px-6 py-4 whitespace-nowrap">
                                                    {typeof row[header] === 'object' ? JSON.stringify(row[header]) : row[header]}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>
            )}
        </div>
    );
}
