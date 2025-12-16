export default function Sidebar({ activeTab, setActiveTab }) {
    const menuItems = [
        { id: 'import', icon: 'database', label: 'Data', active: true },
        { id: 'analysis', icon: 'pie_chart', label: 'Analysis' },
        { id: 'settings', icon: 'settings', label: 'Settings' },
    ];

    return (
        <aside className="w-64 bg-background-dark border-r border-surface-dark hidden lg:flex flex-col h-full shrink-0">
            <div className="p-6 flex items-center gap-3">
                <div className="size-8 rounded bg-primary flex items-center justify-center text-white">
                    <span className="material-symbols-outlined text-xl">analytics</span>
                </div>
                <h1 className="text-xl font-bold tracking-tight text-white">StatLab Pro</h1>
            </div>

            <nav className="flex-1 px-4 py-4 gap-2 flex flex-col">
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg w-full text-left transition-colors ${activeTab === item.id
                            ? 'bg-surface-dark text-white'
                            : 'text-text-secondary hover:bg-surface-dark hover:text-white'
                            }`}
                    >
                        <span className={`material-symbols-outlined ${activeTab === item.id ? 'fill-1' : ''}`}>
                            {item.icon}
                        </span>
                        <span className="text-sm font-medium">{item.label}</span>
                    </button>
                ))}
            </nav>


        </aside>
    );
}
