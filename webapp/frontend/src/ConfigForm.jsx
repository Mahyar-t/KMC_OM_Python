import React from 'react';

const ConfigForm = ({ config, setConfig, disabled }) => {
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setConfig(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (type === 'number' ? Number(value) : value)
    }));
  };

  const handleVecChange = (index, value) => {
      const newVec = [...config.start_xyz];
      newVec[index] = Number(value);
      setConfig(prev => ({ ...prev, start_xyz: newVec }));
  };

  if (!config) return <div className="p-4">Loading config...</div>;

  // Helper to list all potential sweep variables
  const sweepOptions = [
     { id: 'T', title: 'Temperature (K)', prefix: 'T', float: false },
     { id: 'L', title: 'Thickness (nm)', prefix: 'L', float: false },
     { id: 'Ea', title: 'Activation Energy, \u03BB (eV)', prefix: 'Ea', float: true },
     { id: 'Ef', title: 'Fermi Energy (eV)', prefix: 'Ef', float: true },
  ];

  const activeSweep = sweepOptions.find(o => o.id === config.vary);

  return (
    <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-2xl overflow-y-auto max-h-[80vh] scrollbar-thin scrollbar-thumb-white/20">
      <h2 className="text-xl font-bold mb-6 text-white flex items-center gap-2">
         <span className="opacity-80">⚙️</span> <span className="tracking-wide">Simulation Configuration</span>
      </h2>
      
      <div className="space-y-8">
        
        {/* === SECTION 1: SWEEP CONFIGURATION (ISOLATED) === */}
        <div className="bg-brand-orange/5 border border-brand-orange/20 rounded-xl p-5 relative">
            <div className="absolute -top-3 left-4 px-2 bg-[#0D0C0E] text-brand-orange text-xs font-bold uppercase tracking-widest border border-brand-orange/20 rounded">
                Sweep Control
            </div>
            
            <div className="flex flex-col gap-6 mt-2">
                {/* Row 1: Select Variable + Repetitions */}
                <div className="grid grid-cols-2 gap-4">
                     <div className="flex flex-col">
                        <label className="text-xs text-brand-orange/80 mb-1 font-medium uppercase tracking-wider">Sweep Variable</label>
                        <select 
                            name="vary" 
                            value={config.vary} 
                            onChange={handleChange}
                            disabled={disabled}
                            className="bg-black/40 border border-brand-orange/30 rounded px-3 py-2 text-white focus:border-brand-orange outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:bg-black/60"
                        >
                            <option value="T">Temperature (T)</option>
                            <option value="L">Thickness (L)</option>
                            <option value="Ef">Fermi Energy (Ef)</option>
                            <option value="Ea">Activation Energy (Ea)</option>
                        </select>
                    </div>
                    <Input label="Runs per Step" name="rep_total" value={config.rep_total} onChange={handleChange} disabled={disabled} />
                </div>

                {/* Row 2: Range Inputs for Active Variable */}
                {activeSweep && (
                    <div className="bg-black/20 p-4 rounded-lg border border-white/5">
                         <h4 className="text-sm font-bold text-white mb-3 text-center border-b border-white/5 pb-2">
                            {activeSweep.title} Range
                         </h4>
                         <div className="grid grid-cols-3 gap-3">
                            <Input float={activeSweep.float} label="Start" name={`${activeSweep.prefix}start`} value={config[`${activeSweep.prefix}start`]} onChange={handleChange} disabled={disabled} />
                            <Input float={activeSweep.float} label="End" name={`${activeSweep.prefix}end`} value={config[`${activeSweep.prefix}end`]} onChange={handleChange} disabled={disabled} />
                            <Input float={activeSweep.float} label="Step" name={`${activeSweep.prefix}step`} value={config[`${activeSweep.prefix}step`]} onChange={handleChange} disabled={disabled} />
                         </div>
                    </div>
                )}
            </div>
        </div>

        {/* === SECTION 2: MATERIAL & SYSTEM PARAMETERS (MERGED) === */}
        <div className="space-y-2">
            <h3 className="text-sm font-bold text-white/50 uppercase tracking-[0.2em] mb-4 pl-1">Material Parameters</h3>
            
            <div className="grid grid-cols-1 gap-4">
                
                {/* 1. Constants (Variables NOT being swept) */}
                <Section title="Fixed Constants">
                    <div className="grid grid-cols-2 gap-4">
                        {sweepOptions.map(param => (
                            config.vary !== param.id && (
                                <Input 
                                    key={param.id}
                                    float={param.float} 
                                    label={param.title} 
                                    name={`${param.prefix}start`} // When not sweeping, 'start' is the constant value
                                    value={config[`${param.prefix}start`]} 
                                    onChange={handleChange} 
                                    disabled={disabled} 
                                />
                            )
                        ))}
                    </div>
                </Section>

                {/* 2. Energy Landscape */}
                <Section title="Energy Landscape">
                    <div className="grid grid-cols-3 gap-3">
                        <Input float label="Mean (eV)" name="energy_mean_eV" value={config.energy_mean_eV} onChange={handleChange} disabled={disabled} />
                        <Input float label="Sigma (eV)" name="energy_sigma_eV" value={config.energy_sigma_eV} onChange={handleChange} disabled={disabled} />
                        <Input label="SeeD" name="energy_seed" value={config.energy_seed} onChange={handleChange} disabled={disabled} />
                    </div>
                </Section>

                {/* 3. Lattice Structure */}
                <Section title="Lattice Structure">
                    <div className="grid grid-cols-1 gap-3 mb-3">
                         <Input float label="Lattice Constant (nm)" name="lattice_nm" value={config.lattice_nm} onChange={handleChange} disabled={disabled} />
                    </div>
                    {/* Start Position */}
                    <div>
                        <label className="text-[10px] text-white/50 tracking-wider mb-1 px-1 font-medium block">Start Position (X, Y, Z)</label>
                        <div className="flex gap-2">
                            {['X', 'Y', 'Z'].map((label, i) => (
                                <div key={label} className="flex-1">
                                    <input
                                        type="number"
                                        placeholder={label}
                                        value={config.start_xyz ? config.start_xyz[i] : 0}
                                        onChange={(e) => handleVecChange(i, e.target.value)}
                                        disabled={disabled}
                                        className="bg-white/5 border border-white/10 rounded px-2 py-1.5 text-white text-sm focus:border-brand-orange outline-none transition-all w-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/10 text-center"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </Section>

            </div>
        </div>

        {/* === SECTION 3: SIMULATION SETUP === */}
        <div className="space-y-2">
             <h3 className="text-sm font-bold text-white/50 uppercase tracking-[0.2em] mb-4 pl-1">Simulation Setup</h3>
             
             <div className="grid grid-cols-1 gap-4">
                
                {/* Max Steps & Seed */}
                <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                    <div className="grid grid-cols-2 gap-4">
                        <Input label="Max Steps" name="max_steps" value={config.max_steps} onChange={handleChange} disabled={disabled} />
                        <Input label="RNG Seed Base" name="seed_base" value={config.seed_base} onChange={handleChange} disabled={disabled} />
                    </div>
                </div>

                {/* Recombination & Output */}
                <Section title="Process & Output">
                     <div className="flex flex-col gap-4">
                         {/* Recombination */}
                         <div className="flex flex-col gap-2">
                             <div className="flex items-center gap-3 bg-black/20 p-2 rounded border border-white/5">
                                 <input 
                                    type="checkbox" 
                                    id="recombination"
                                    name="recombination" 
                                    checked={config.recombination} 
                                    onChange={handleChange} 
                                    disabled={disabled}
                                    className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-brand-orange focus:ring-brand-orange disabled:opacity-50"
                                />
                                 <label htmlFor="recombination" className="text-xs text-gray-300 font-medium cursor-pointer select-none">Enable Recombination</label>
                             </div>
                             {config.recombination && (
                                 <Input float label="Rate k_rec (1/s)" name="k_rec" value={config.k_rec} onChange={handleChange} disabled={disabled} />
                             )}
                         </div>

                         {/* Save Raw */}
                         <div className="flex items-center gap-3 bg-black/20 p-2 rounded border border-white/5">
                             <input 
                                type="checkbox" 
                                id="save_raw"
                                name="save_raw" 
                                checked={config.save_raw} 
                                onChange={handleChange} 
                                disabled={disabled}
                                className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-brand-orange focus:ring-brand-orange"
                            />
                             <label htmlFor="save_raw" className="text-xs text-gray-400 cursor-pointer select-none">Save Raw Trajectories</label>
                         </div>
                     </div>
                </Section>
             </div>
        </div>

      </div>
    </div>
  );
};

const Section = ({ title, children }) => (
    <div className="bg-white/5 rounded-xl p-4 border border-white/5">
        <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-3 border-b border-white/5 pb-1">{title}</h3>
        {children}
    </div>
);

const Input = ({ label, name, value, onChange, disabled, float }) => (
  <div className="flex flex-col w-full">
    <label className="text-[10px] text-white/50 tracking-wider mb-1 px-1 font-medium truncate" title={label}>{label}</label>
    <input
      type="number"
      step={float ? "0.01" : "1"}
      name={name}
      value={value}
      onChange={onChange}
      disabled={disabled}
      className="bg-white/5 border border-white/10 rounded px-2 py-1.5 text-white text-sm focus:border-brand-orange outline-none transition-all w-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/10"
    />
  </div>
);

export default ConfigForm;
