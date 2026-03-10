import React from 'react';
import Footer from './components/Footer';

const SimulationHub = ({ onAppSelect, onBack }) => {
  return (
    <div className="min-h-screen text-white font-sans flex flex-col bg-landing-bg overflow-hidden relative selection:bg-landing-orange selection:text-black">
      
       {/* Navigation - Standardized */}
       <nav className="relative z-20 flex justify-between items-center p-8 md:px-16">
         <button onClick={onBack} className="text-2xl font-bold tracking-[0.2em] text-white/90 hover:text-white transition-colors">HALIDEON</button>
         <button onClick={onBack} className="text-sm font-medium hover:text-landing-orange transition-colors tracking-widest uppercase">
            Back Home
         </button>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-4 relative z-20">

        {/* Main Content */}
        <main className="flex flex-col items-center justify-center min-h-[60vh]">
            <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 text-center">
                Select Simulation Tool
            </h1>
            <p className="text-white/60 text-lg mb-16 text-center max-w-xl">
                Choose from our suite of advanced simulation tools designed for organic material analysis.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl px-4">
                
                {/* Button 1 (Active) */}
                <button 
                    onClick={() => onAppSelect('kmc')}
                    className="group relative flex flex-col items-center justify-center p-8 h-80 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 hover:bg-white/10 hover:border-landing-orange/50 transition-all duration-300 shadow-2xl hover:shadow-landing-orange/20"
                >
                    <div className="w-20 h-20 mb-6 rounded-2xl bg-gradient-to-br from-landing-orange to-landing-orange/20 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                    </div>
                    <h3 className="text-2xl font-bold mb-2 group-hover:text-landing-orange transition-colors">KMC Simulation</h3>
                    <p className="text-sm text-white/50 text-center">Charge carrier dynamics in organic materials</p>
                    
                    <div className="absolute bottom-6 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 text-landing-orange text-sm font-bold uppercase tracking-wider">
                        Launch App
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </div>
                </button>

                {/* Button 2 (Disabled) */}
                <div className="relative flex flex-col items-center justify-center p-8 h-80 rounded-3xl bg-white/5 backdrop-blur-sm border border-white/5 opacity-60 cursor-not-allowed">
                    <div className="w-20 h-20 mb-6 rounded-2xl bg-white/5 flex items-center justify-center grayscale">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                        </svg>
                    </div>
                    <h3 className="text-xl font-bold mb-2 text-white/50">Drift Diffusion</h3>
                    <p className="text-sm text-white/30 text-center">Coming Soon</p>
                </div>

                {/* Button 3 (Disabled) */}
                <div className="relative flex flex-col items-center justify-center p-8 h-80 rounded-3xl bg-white/5 backdrop-blur-sm border border-white/5 opacity-60 cursor-not-allowed">
                     <div className="w-20 h-20 mb-6 rounded-2xl bg-white/5 flex items-center justify-center grayscale">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                        </svg>
                    </div>
                    <h3 className="text-xl font-bold mb-2 text-white/50">Master Equation</h3>
                     <p className="text-sm text-white/30 text-center">Coming Soon</p>
                </div>

            </div>
        </main>
        
        <Footer />
      </div>

      {/* Background Decoration (Blobs) */}
      <div className="absolute top-[-20%] right-[-10%] w-[60vw] h-[60vw] bg-landing-accent/20 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[50vw] h-[50vw] bg-landing-brown/20 rounded-full blur-[150px] pointer-events-none" />
    </div>
  );
};

export default SimulationHub;
