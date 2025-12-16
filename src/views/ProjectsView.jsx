export default function ProjectsView({ onNavigate }) {
    const projects = [
        { id: 1, name: 'Project Alpha', status: 'In Progress', updated: '2 hours ago', records: '1,240', tags: ['Sales', 'Q3'] },
        { id: 2, name: 'Marketing Survey 2024', status: 'Completed', updated: 'Yesterday', records: '560', tags: ['Survey', 'Marketing'] },
        { id: 3, name: 'Customer Churn Analysis', status: 'In Progress', updated: '3 days ago', records: '8,900', tags: ['Churn', 'Customer'] },
        { id: 4, name: 'Financial Report Q2', status: 'Completed', updated: '1 week ago', records: '250', tags: ['Finance'] },
    ];

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-black tracking-tight text-white mb-2">Projects</h2>
                    <p className="text-text-secondary">Manage your statistical analysis projects.</p>
                </div>
                <button
                    onClick={() => onNavigate('import')}
                    className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-blue-600 text-white font-bold rounded-lg shadow-lg shadow-primary/20 transition-all"
                >
                    <span className="material-symbols-outlined">add</span>
                    New Project
                </button>
            </div>

            <div className="bg-surface-dark rounded-xl border border-surface-dark-hover overflow-hidden">
                <table className="w-full text-sm text-left text-text-secondary">
                    <thead className="text-xs uppercase bg-surface-dark border-b border-surface-dark-hover text-text-secondary">
                        <tr>
                            <th className="px-6 py-4">Project Name</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Records</th>
                            <th className="px-6 py-4">Last Updated</th>
                            <th className="px-6 py-4">Tags</th>
                            <th className="px-6 py-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-dark-hover">
                        {projects.map((project) => (
                            <tr key={project.id} className="hover:bg-surface-dark-hover/30 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <span className="material-symbols-outlined text-primary bg-primary/10 p-2 rounded-lg">folder</span>
                                        <span className="font-bold text-white">{project.name}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded text-xs font-bold border ${project.status === 'Completed' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-blue-500/10 text-blue-500 border-blue-500/20'}`}>
                                        {project.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 font-mono text-white">{project.records}</td>
                                <td className="px-6 py-4">{project.updated}</td>
                                <td className="px-6 py-4">
                                    <div className="flex gap-1">
                                        {project.tags.map(tag => (
                                            <span key={tag} className="px-2 py-0.5 bg-background-dark rounded text-xs border border-surface-dark-hover">{tag}</span>
                                        ))}
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <button className="text-text-secondary hover:text-white transition-colors">
                                        <span className="material-symbols-outlined">more_vert</span>
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
