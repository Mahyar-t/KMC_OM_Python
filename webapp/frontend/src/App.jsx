import React, { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import PageTransition from './PageTransition';
import ConfigForm from './ConfigForm';
import LogTerminal from './components/LogTerminal';
import ResultsView from './ResultsView';
import LandingPage from './LandingPage';
import About from './About';
import Contact from './Contact';
import SimulationHub from './SimulationHub';
import Footer from './components/Footer';
import { getDefaultConfig, runSimulation, stopSimulation } from './api';

function App() {
  const [view, setView] = useState('intro'); // 'intro' | 'hub' | 'app' | 'about' | 'contact'
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [energyHist, setEnergyHist] = useState(null);
  const [artifacts, setArtifacts] = useState([]);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('input'); // 'input' or 'results'

  useEffect(() => {
    getDefaultConfig()
      .then(setConfig)
      .catch(err => {
        console.error(err);
        setError("Failed to load configuration");
      });
  }, []);

  const logTerminalRef = React.useRef(null);

  const handleRun = async () => {
    setLoading(true);
    setError(null);
    if (logTerminalRef.current) {
        logTerminalRef.current.clear();
    }
    try {
      const data = await runSimulation(config);
      setResults(data.results);
      setEnergyHist(data.energy_histogram);
      setArtifacts(data.artifacts);
      setActiveTab('results'); // Auto-switch to results on success
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || "Simulation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleStop = async () => {
    try {
      await stopSimulation();
    } catch (err) {
      console.error("Failed to stop simulation:", err);
    }
  };

  return (
    <AnimatePresence mode="wait">
      {view === 'intro' && (
        <PageTransition key="intro">
            <LandingPage 
                onStart={() => setView('hub')} 
                onAbout={() => setView('about')}
                onContact={() => setView('contact')}
            />
        </PageTransition>
      )}

      {view === 'hub' && (
        <PageTransition key="hub">
            <SimulationHub 
                onAppSelect={(app) => {
                    if (app === 'kmc') setView('app');
                }}
                onBack={() => setView('intro')}
            />
        </PageTransition>
      )}

      {view === 'about' && (
        <PageTransition key="about">
            <About onBack={() => setView('intro')} onContact={() => setView('contact')} />
        </PageTransition>
      )}
      
      {view === 'contact' && (
        <PageTransition key="contact">
            <Contact onBack={() => setView('intro')} />
        </PageTransition>
      )}

      {view === 'app' && (
        <PageTransition key="app">
            <div className="min-h-screen text-white font-sans flex flex-col bg-landing-bg overflow-hidden relative selection:bg-landing-orange selection:text-black">
               {/* Universal Navigation */}
               <nav className="relative z-20 flex justify-between items-center p-8 md:px-16">
                 <button onClick={() => setView('intro')} className="text-2xl font-bold tracking-[0.2em] text-white/90 hover:text-white transition-colors">HALIDEON</button>
                 <button onClick={() => setView('intro')} className="text-sm font-medium hover:text-landing-orange transition-colors tracking-widest uppercase">
                    Back Home
                 </button>
               </nav>

              <div className="container mx-auto px-4 pb-8 flex-1 flex flex-col relative z-10">
                <header className="mb-6">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-4">
                             <button 
                                onClick={() => setView('hub')}
                                className="mr-2 p-2 rounded-full hover:bg-white/10 text-white/70 hover:text-brand-orange transition-colors"
                                title="Back to Apps"
                             >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                                </svg>
                             </button>
                            <img src="/vite_no_text2.png" alt="Logo" className="w-20 h-20 object-contain drop-shadow-lg" />
                            <div>
                                <h1 className="text-4xl font-extrabold tracking-tight text-white drop-shadow-md">
                                    TAOXRA 
                                </h1>
                                <p className="text-white/80 mt-0.5 text-sm font-medium tracking-wide">KMC simulation software for charge carrier dynamics in organic materials</p>
                            </div>
                        </div>
                        
                        {/* Action Buttons */}
                        <div className="flex items-center gap-4">
                            {loading ? (
                                 <div className="flex items-center space-x-6">
                                    <div className="flex items-center space-x-2 text-white/80">
                                        <svg className="animate-spin h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        <span>Processing...</span>
                                    </div>
                                    <button
                                        onClick={handleStop}
                                        className="px-6 py-2 bg-red-600/80 hover:bg-red-600 text-white rounded-full font-semibold shadow-lg shadow-red-500/20 backdrop-blur-sm transition-all"
                                    >
                                        Stop
                                    </button>
                                 </div>
                            ) : (
                                config && (
                                    <button
                                        onClick={handleRun}
                                        className="px-8 py-3 bg-gradient-to-r from-brand-orange to-brand-slate hover:from-brand-orange/90 hover:to-brand-slate/90 text-white rounded-full font-bold shadow-lg shadow-brand-orange/20 transform hover:scale-105 transition-all"
                                    >
                                        Run Simulation
                                    </button>
                                )
                            )}
                        </div>
                    </div>
        
                    {/* Tabs */}
                    <div className="flex gap-4 border-b border-white/10">
                        <button
                            onClick={() => setActiveTab('input')}
                            className={`px-6 py-2 font-medium transition-colors border-b-2 ${
                                activeTab === 'input' 
                                    ? 'border-brand-orange text-brand-orange' 
                                    : 'border-transparent text-white/60 hover:text-white'
                            }`}
                        >
                            Inputs & Logs
                        </button>
                        <button
                            onClick={() => setActiveTab('results')}
                            className={`px-6 py-2 font-medium transition-colors border-b-2 ${
                                activeTab === 'results' 
                                    ? 'border-brand-orange text-brand-orange' 
                                    : 'border-transparent text-white/60 hover:text-white'
                            }`}
                        >
                            Results & Plots
                        </button>
                    </div>
                </header>
        
                {error && (
                    <div className="bg-red-500/20 border border-red-500/50 text-red-200 p-4 rounded-xl mb-6">
                        <strong>Error:</strong> {error}
                    </div>
                )}
        
                {/* Tab Content */}
                <main className="flex-1 relative">
                    <div className={`flex flex-col h-full gap-4 ${activeTab === 'input' ? '' : 'hidden'}`}>
                        <div className="flex-1 min-h-0 overflow-hidden">
                            <ConfigForm config={config} setConfig={setConfig} disabled={loading} />
                        </div>
                        <div className="h-1/3 min-h-[200px] flex flex-col">
                                <div className="flex-1 bg-black/40 rounded-xl overflow-hidden border border-white/10 p-1">
                                <LogTerminal ref={logTerminalRef} />
                                </div>
                        </div>
                    </div>
        
                    <div className={`h-full ${activeTab === 'results' ? '' : 'hidden'}`}>
                        <ResultsView results={results} vary={config?.vary} energyHist={energyHist} artifacts={artifacts} />
                    </div>
                </main>
                
                <Footer />
              </div>
        
               {/* Background Decoration */}
               <div className="absolute top-[-20%] right-[-10%] w-[60vw] h-[60vw] bg-landing-accent/20 rounded-full blur-[150px] pointer-events-none" />
               <div className="absolute bottom-[-20%] left-[-10%] w-[50vw] h-[50vw] bg-landing-brown/20 rounded-full blur-[150px] pointer-events-none" />
            </div>
        </PageTransition>
      )}
    </AnimatePresence>
  );
}

export default App;
