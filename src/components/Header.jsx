export default function Header() {
    return (
        <header className="h-16 border-b border-surface-dark bg-background-dark flex items-center justify-between px-6 shrink-0 z-10">
            <button className="lg:hidden text-white mr-4">
                <span className="material-symbols-outlined">menu</span>
            </button>

            <div className="flex items-center gap-2 text-sm">
                <a href="#" className="text-text-secondary font-medium hover:text-white">Project Alpha</a>
                <span className="text-text-secondary">/</span>
                <span className="text-white font-medium">Active Session</span>
            </div>

            {/* Right side controls removed as requested */}
            <div></div>
        </header>
    );
}
