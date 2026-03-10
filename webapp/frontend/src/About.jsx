import React from 'react';
import Footer from './components/Footer';

const About = ({ onBack, onContact }) => {
  return (
    <div className="min-h-screen bg-landing-bg text-white font-sans selection:bg-landing-orange selection:text-black overflow-hidden relative flex flex-col">
       {/* Navigation - Moved outside container to match LandingPage position */}
       <nav className="relative z-20 flex justify-between items-center p-8 md:px-16">
         <button onClick={onBack} className="text-2xl font-bold tracking-[0.2em] text-white/90 hover:text-white transition-colors">HALIDEON</button>
         <button onClick={onBack} className="text-sm font-medium hover:text-landing-orange transition-colors tracking-widest uppercase">
            Back Home
         </button>
      </nav>

      <div className="container mx-auto px-6 relative z-10 flex flex-col h-full flex-1">
        {/* Main Content */}

        <main className="max-w-4xl mx-auto mt-10 flex-1">
            <h2 className="text-4xl md:text-6xl font-black mb-12 tracking-tighter shadow-orange-500/20 drop-shadow-2xl">
              <span className="text-white">ABOUT</span> <span className="text-landing-orange">ME</span>
            </h2>
            
            <div className="space-y-8 text-lg md:text-xl text-white/70 leading-relaxed font-light text-justify">
                <div className="relative">
                     <img 
                        src="/mahyar.jpg" 
                        alt="Mahyar Taherpour" 
                        className="float-right ml-8 mb-4 w-48 h-48 md:w-64 md:h-64 object-cover rounded-2xl shadow-xl shadow-black/50 border border-white/10 hover:scale-105 transition-transform duration-500"
                    />
                    <p>
                        I’m <span className="text-white font-medium">Mahyar Taherpour (PhD)</span>, a scientific software and machine-learning engineer. My work sits where physics, simulation, and production-quality software meet. I build tools that help researchers and engineers turn ideas into models, and models into results they can trust.
                    </p>
                </div>
                <p>
                    I earned my PhD in Applied Computational Physics at Eindhoven University of Technology, where my research focused on accurate and fast modeling of opto-electronic processes and advanced simulation methods. Before that, I completed an M.Sc. in Solid-State Physics at the University of Tehran, working on charge transport modeling in solar-cell materials.
                </p>
                <div className="w-24 h-1 bg-landing-orange rounded-full"></div>
                <p>
                    Over the past years, I’ve worked on high-performance simulation software and ML-driven engineering systems, using tools like Python and C++, numerical solvers, and scalable computing. I also apply practical software engineering practices, including testing, clean architecture, and CI/CD, so the final product is not just a demo, but something people can actually use.
                </p>
                <p>
                    This website is built around that same goal: a web-based simulation tool that makes it easier to explore designs, test assumptions, and learn faster without needing heavy setup or long trial and error cycles for scientific users.
                </p>
                <p className="text-landing-orange font-medium">
                    If you’d like to collaborate, give feedback, or discuss use-cases, feel free to reach out via my LinkedIn, GitHub, or contact page.
                </p>
                
                <div className="flex gap-6 pt-4 flex-wrap">
                    <a 
                        href="https://www.linkedin.com/in/mahyartaherpour/" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 px-6 py-3 bg-white/5 border border-white/20 rounded-full hover:bg-[#0077b5] hover:border-transparent transition-all duration-300 group"
                    >
                        <svg className="w-6 h-6 fill-white group-hover:fill-white" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                        </svg>
                        <span className="font-semibold tracking-wide">LinkedIn</span>
                    </a>

                    <a 
                        href="https://github.com/Mahyar-t" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 px-6 py-3 bg-white/5 border border-white/20 rounded-full hover:bg-[#333] hover:border-transparent transition-all duration-300 group"
                    >
                        <svg className="w-6 h-6 fill-white group-hover:fill-white" viewBox="0 0 24 24" aria-hidden="true">
                             <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"></path>
                        </svg>
                        <span className="font-semibold tracking-wide">GitHub</span>
                    </a>

                    <button 
                        onClick={onContact}
                        className="flex items-center gap-3 px-6 py-3 bg-white/5 border border-white/20 rounded-full hover:bg-landing-orange hover:border-transparent transition-all duration-300 group"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-white group-hover:text-black transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        <span className="font-semibold tracking-wide group-hover:text-black transition-colors">Contact Me</span>
                    </button>
                </div>
            </div>
        </main>
        
        <Footer />
      </div>
       {/* Background Decoration */}
      <div className="absolute top-[-20%] right-[-10%] w-[60vw] h-[60vw] bg-landing-accent/20 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[50vw] h-[50vw] bg-landing-brown/20 rounded-full blur-[150px] pointer-events-none" />
    </div>
  );
};

export default About;
