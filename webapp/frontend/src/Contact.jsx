import React, { useState } from 'react';
import Footer from './components/Footer';

const Contact = ({ onBack }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [status, setStatus] = useState(null); // 'submitting', 'success', 'error'

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('submitting');

    try {
      const response = await fetch("https://formsubmit.co/ajax/mahyar.taherpour@outlook.com", {
        method: "POST",
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setStatus('success');
        setFormData({ name: '', email: '', message: '' });
      } else {
        setStatus('error');
      }
    } catch (error) {
      console.error("Form submission error:", error);
      setStatus('error');
    }
  };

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
        <main className="max-w-3xl mx-auto mt-4 w-full flex-1">
            <h2 className="text-4xl md:text-5xl font-black mb-8 tracking-tighter">
              GET IN <span className="text-transparent bg-clip-text bg-gradient-to-r from-landing-orange to-landing-brown">TOUCH</span>
            </h2>
            
           <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="flex flex-col gap-2">
                    <label className="text-xs uppercase tracking-widest text-landing-orange">Name</label>
                    <input 
                        type="text" 
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className="bg-white/5 border-b border-white/20 p-3 focus:border-landing-orange outline-none transition-colors hover:bg-white/10" 
                        placeholder="Your Name" 
                    />
                 </div>
                 <div className="flex flex-col gap-2">
                    <label className="text-xs uppercase tracking-widest text-landing-orange">Email</label>
                    <input 
                        type="email" 
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="bg-white/5 border-b border-white/20 p-3 focus:border-landing-orange outline-none transition-colors hover:bg-white/10" 
                        placeholder="john@example.com" 
                    />
                 </div>
              </div>
              
              <div className="flex flex-col gap-2">
                    <label className="text-xs uppercase tracking-widest text-landing-orange">Message</label>
                    <textarea 
                        rows="4" 
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        className="bg-white/5 border-b border-white/20 p-3 focus:border-landing-orange outline-none transition-colors hover:bg-white/10 resize-none" 
                        placeholder="How can we help?"
                    ></textarea>
              </div>

              <div className="flex items-center justify-between mt-4">
                  <button 
                    disabled={status === 'submitting'}
                    className="px-10 py-4 bg-landing-orange text-black font-bold tracking-widest hover:bg-white transition-colors uppercase disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                      {status === 'submitting' ? 'Sending...' : 'Send Message'}
                  </button>
                  
                  {status === 'success' && (
                      <span className="text-green-400 font-medium tracking-wide animate-pulse">
                          Message sent successfully!
                      </span>
                  )}
                  
                  {status === 'error' && (
                      <span className="text-red-400 font-medium tracking-wide">
                          Failed to send. Please try again.
                      </span>
                  )}
              </div>
           </form>
           
           <p className="mt-8 text-white/40 text-sm">
                Powered by FormSubmit.
           </p>

        </main>
        
        <Footer />
      </div>
      
       {/* Background Decoration */}
       <div className="absolute top-[-20%] right-[-10%] w-[60vw] h-[60vw] bg-landing-accent/20 rounded-full blur-[150px] pointer-events-none" />
       <div className="absolute bottom-[-20%] left-[-10%] w-[50vw] h-[50vw] bg-landing-brown/20 rounded-full blur-[150px] pointer-events-none" />
    </div>
  );
};

export default Contact;
