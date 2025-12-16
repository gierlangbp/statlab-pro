export default function DashboardView({ onNavigate }) {
    const stats = [
        { label: 'Total Projects', value: '12', icon: 'folder', color: 'text-primary' },
        { label: 'Datasets Analyzed', value: '48', icon: 'database', color: 'text-purple-400' },
        { label: 'Avg Processing Time', value: '1.2s', icon: 'speed', color: 'text-emerald-400' },
        { label: 'Reports Generated', value: '156', icon: 'description', color: 'text-orange-400' },
    ];

    const activities = [
        { id: 1, action: 'Imported new dataset', target: 'sales_q3_2023.csv', time: '2 mins ago', icon: 'upload_file' },
        { id: 2, action: 'Completed analysis', target: 'marketing_survey_results.csv', time: '1 hour ago', icon: 'analytics' },
        { id: 3, action: 'Exported report', target: 'q2_financials.pdf', time: '4 hours ago', icon: 'download' },
        { id: 4, action: 'Created new project', target: 'Project Beta', time: 'Yesterday', icon: 'create_new_folder' },
    ];

    return (
        <div className="space-y-8 animate-fade-in">
            <div>
                <h2 className="text-3xl font-black tracking-tight text-white mb-2">Dashboard</h2>
                <p className="text-text-secondary">Overview of your statistical workspace.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, idx) => (
                    <div key={idx} className="bg-surface-dark p-6 rounded-xl border border-surface-dark-hover flex items-center justify-between group hover:border-primary/50 transition-colors">
                        <div>
                            <p className="text-sm font-bold text-text-secondary uppercase mb-1">{stat.label}</p>
                            <p className="text-3xl font-black text-white">{stat.value}</p>
                        </div>
                        <div className={`p-3 rounded-lg bg-surface-dark-hover ${stat.color} bg-opacity-10 group-hover:scale-110 transition-transform`}>
                            <span className="material-symbols-outlined text-2xl">{stat.icon}</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-surface-dark rounded-xl border border-surface-dark-hover p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <span className="material-symbols-outlined text-primary">history</span>
                            Recent Activity
                        </h3>
                        <button className="text-xs font-bold text-primary hover:text-white transition-colors">View All</button>
                    </div>
                    <div className="space-y-4">
                        {activities.map((activity) => (
                            <div key={activity.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-surface-dark-hover/50 transition-colors">
                                <div className="size-10 rounded-full bg-surface-dark-hover flex items-center justify-center shrink-0">
                                    <span className="material-symbols-outlined text-text-secondary">{activity.icon}</span>
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm text-white font-medium">
                                        {activity.action} <span className="text-text-secondary">on</span> <span className="text-primary">{activity.target}</span>
                                    </p>
                                    <p className="text-xs text-text-secondary">{activity.time}</p>
                                </div>
                                <button className="text-text-secondary hover:text-white">
                                    <span className="material-symbols-outlined">navigate_next</span>
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-surface-dark rounded-xl border border-surface-dark-hover p-6 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="size-20 rounded-full bg-primary/20 flex items-center justify-center text-primary mb-2">
                        <span className="material-symbols-outlined text-4xl">add</span>
                    </div>
                    <h3 className="text-xl font-bold text-white">New Analysis</h3>
                    <p className="text-text-secondary text-sm">Start a new project by importing a dataset.</p>
                    <button
                        onClick={() => onNavigate('import')}
                        className="px-6 py-2.5 bg-primary hover:bg-blue-600 text-white font-bold rounded-lg shadow-lg shadow-primary/20 transition-all w-full"
                    >
                        Start Now
                    </button>
                </div>
            </div>
        </div>
    );
}
