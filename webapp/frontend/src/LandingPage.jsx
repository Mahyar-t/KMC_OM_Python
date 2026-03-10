import React from 'react';
import Footer from './components/Footer';

const LandingPage = ({ onStart, onAbout, onContact }) => {
  return (
    <div className="relative min-h-screen bg-landing-bg overflow-hidden text-white font-sans selection:bg-landing-orange selection:text-black flex flex-col">

      {/* Background Image & Overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center z-0 animate-fade-in"
        style={{ backgroundImage: "url('/landing_bg.png')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-landing-bg/50 to-landing-bg"></div>
        <div className="absolute inset-0 bg-black/20"></div>
      </div>

      {/* Navigation */}
      <nav className="relative z-20 flex justify-between items-center p-8 md:px-16">
        <button onClick={() => window.location.reload()} className="text-2xl font-bold tracking-[0.2em] text-white/90 hover:text-white transition-colors">HALIDEON</button>
        <div className="hidden md:flex gap-10 text-lg font-medium tracking-widest uppercase">
          <button onClick={onStart} className="text-white/80 hover:text-landing-orange transition-colors relative group">
            Simulation Apps
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-landing-orange transition-all group-hover:w-full"></span>
          </button>
          <button onClick={onAbout} className="text-white/80 hover:text-landing-orange transition-colors relative group">
            About
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-landing-orange transition-all group-hover:w-full"></span>
          </button>
          <button onClick={onContact} className="text-white/80 hover:text-landing-orange transition-colors relative group">
            Contact
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-landing-orange transition-all group-hover:w-full"></span>
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-center text-center px-4">

        <div className="relative mb-4">
          {/* Decorative Circle */}
          <div className="absolute top-1/2 left-[-60px] -translate-y-1/2 w-12 h-12 border border-landing-orange/30 rounded-full flex items-center justify-center animate-spin-slow">
            <div className="w-1 h-1 bg-landing-orange rounded-full"></div>
          </div>

          <h1 className="text-[2.7rem] md:text-[5rem] font-black tracking-tighter leading-none mb-2 drop-shadow-2xl">
            Prototype   <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-landing-orange to-landing-orange/80">Without</span> <br />
            Fabrication
          </h1>

          <div className="absolute top-1/2 right-[-80px] -translate-y-1/2 w-20 h-px bg-white/20 hidden md:block"></div>
        </div>

        <p className="max-w-2xl text-white/90 text-xl leading-relaxed mb-6 font-light backdrop-blur-sm p-8 rounded-2xl border border-white/5 bg-black/20">
          Turn hypotheses into curves, and parameters into answers.<br />
          Try the demo and begin your simulation journey with us.
        </p>

        <button
          onClick={onStart}
          className="group relative px-8 py-3 overflow-hidden rounded-full transition-all hover:scale-105"
        >
          <span className="relative z-10 text-sm font-bold tracking-[0.2em] uppercase text-white border-b border-landing-orange pb-1 group-hover:text-landing-orange transition-colors">
            Discover our simulation tools
          </span>
        </button>

      </main>

      <Footer />

      {/* Floating Elements decoration */}
      <div className="absolute top-1/4 left-10 w-32 h-32 border border-landing-accent/20 rounded-full opacity-20 animate-float"></div>
      <div className="absolute bottom-1/4 right-10 w-24 h-24 border border-landing-brown/30 rotate-45 opacity-20 animate-float-delayed"></div>

    </div>
  );
};

export default LandingPage;
