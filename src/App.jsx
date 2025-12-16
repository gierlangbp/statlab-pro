import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ImportView from './views/ImportView';
import AnalysisView from './views/AnalysisView';
// Removed Dashboard/Projects imports
import SettingsView from './views/SettingsView';

function App() {
  const [activeTab, setActiveTab] = useState('import'); // Default to Data
  const [data, setData] = useState(null);


  const [theme, setTheme] = useState('dark');

  // Apply theme class
  useEffect(() => {
    const root = window.document.documentElement; // or body
    const appContainer = document.getElementById('app-container');

    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // We are using a specific bg class logic in the main div. 
  // If 'dark' mode is active, we want dark bg. 
  // 'light' mode -> lighter bg.
  // Tailwind 'dark:' prefix works if 'dark' class is on parent.
  // We'll toggle the `dark` class on the container or use a state-based class.

  return (
    <div id="app-container" className={`flex h-screen overflow-hidden font-display transition-colors duration-300 ${theme === 'dark' ? 'bg-background-dark text-white' : 'bg-gray-100 text-slate-900'}`}>
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="flex-1 flex flex-col h-full relative overflow-hidden">
        <Header />

        <main className="flex-1 overflow-y-auto p-6 lg:p-10">
          <div className="max-w-7xl mx-auto space-y-8">
            {activeTab === 'import' && (
              <ImportView
                onDataLoaded={(parsedData) => {
                  setData(parsedData);
                }}
                currentData={data}
                onProceed={() => setActiveTab('analysis')}
              />
            )}

            {activeTab === 'analysis' && (
              <AnalysisView data={data} />
            )}

            {activeTab === 'settings' && (
              <SettingsView
                theme={theme}
                onToggleTheme={(t) => setTheme(t)}
              />
            )}

          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
