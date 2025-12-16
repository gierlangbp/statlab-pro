export default function SettingsView({ theme, onToggleTheme }) {

    return (
        <div className="space-y-8 animate-fade-in">
            <div>
                <h2 className={`text-3xl font-black tracking-tight mb-2 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Settings</h2>
                <p className="text-text-secondary">Manage your preferences.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    {/* Appearance Section */}
                    <div className={`rounded-xl border p-6 ${theme === 'dark' ? 'bg-surface-dark border-surface-dark-hover' : 'bg-white border-gray-200 shadow-sm'}`}>
                        <h3 className={`text-lg font-bold mb-6 flex items-center gap-2 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                            <span className="material-symbols-outlined text-primary">palette</span>
                            Appearance
                        </h3>
                        <div className={`flex items-center justify-between p-4 rounded-lg border ${theme === 'dark' ? 'bg-background-dark border-surface-dark-hover' : 'bg-gray-50 border-gray-200'}`}>
                            <div>
                                <p className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Theme Mode</p>
                                <p className="text-xs text-text-secondary">Switch between dark and light themes.</p>
                            </div>
                            <div className={`flex p-1 rounded-lg border ${theme === 'dark' ? 'bg-surface-dark border-surface-dark-hover' : 'bg-gray-200 border-gray-300'}`}>
                                <button
                                    onClick={() => onToggleTheme('light')}
                                    className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-bold transition-all ${theme === 'light' ? 'bg-white text-primary shadow' : 'text-text-secondary hover:text-slate-600'}`}
                                >
                                    <span className="material-symbols-outlined text-sm">light_mode</span>
                                    Light
                                </button>
                                <button
                                    onClick={() => onToggleTheme('dark')}
                                    className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-bold transition-all ${theme === 'dark' ? 'bg-primary text-white shadow' : 'text-text-secondary hover:text-slate-600'}`}
                                >
                                    <span className="material-symbols-outlined text-sm">dark_mode</span>
                                    Dark
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Side Panel Info */}
                <div className="space-y-6">
                    <div className={`rounded-xl border p-6 ${theme === 'dark' ? 'bg-surface-dark border-surface-dark-hover' : 'bg-white border-gray-200 shadow-sm'}`}>
                        <h3 className={`text-sm font-bold mb-4 uppercase ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>System Info</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-text-secondary">Version</span>
                                <span className="font-mono text-primary">1.0.0 (Beta)</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-text-secondary">Framework</span>
                                <span className={`font-mono ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>React 18</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-text-secondary">Build</span>
                                <span className={`font-mono ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>2025.12.16</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
