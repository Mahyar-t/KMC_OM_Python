import React from 'react';
import Plot from 'react-plotly.js';

const ResultsView = ({ results, vary, energyHist, artifacts }) => {
  if (!results || results.length === 0) return null;
  
  const [logScale, setLogScale] = React.useState(true);
  const [showDownloads, setShowDownloads] = React.useState(false);

  // Determine X-axis and Labels based on what was varied
  const metricKeys = ["Travel(nm)", "Time(ns)", "D(cm^2/s)", "mu(cm^2/Vs)", "±Travel", "±Time", "±D", "±Mu"];
  const allKeys = Object.keys(results[0]);
  const sweepKey = allKeys.find(k => !metricKeys.includes(k)) || allKeys[0];

  // Map backend keys to Human-Readable Labels
  const labelMapping = {
    "T(K)": "Temperature (K)",
    "L(nm)": "Box Size (nm)",
    "w": "Width",
    "Ef(eV)": "Fermi Level (eV)",
    "Ea(eV)": "Activation Energy (eV)"
  };
  
  const xLabel = labelMapping[sweepKey] || sweepKey;

  // Prepare Data for Plotly
  const xData = results.map(row => row[sweepKey]);
  const muData = results.map(row => row["mu(cm^2/Vs)"]);
  const muErrData = results.map(row => row["±Mu"]);
  const dData = results.map(row => row["D(cm^2/s)"]);
  const dErrData = results.map(row => row["±D"]);

  // Common Layout Options for Midwam Theme
  const commonLayout = {
    paper_bgcolor: 'rgba(0,0,0,0)',
    plot_bgcolor: 'rgba(0,0,0,0)',
    font: { color: '#ffffff', family: 'Inter, sans-serif' },
    xaxis: { 
      title: { text: xLabel, font: { color: '#ffffff' } },
      gridcolor: '#333',
      zerolinecolor: '#333',
      tickcolor: '#ffffff',
    },
    yaxis: { 
      gridcolor: '#333',
      zerolinecolor: '#333',
      tickcolor: '#ffffff',
    },
    legend: {
      orientation: 'h',
      y: 1.1,
      x: 0.5,
      xanchor: 'center',
      font: { color: '#ffffff' }
    },
    margin: { t: 30, l: 80, r: 20, b: 50 },
    autosize: true,
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
      
      {/* Controls */}
      <div className="col-span-full flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          
          {/* Artifacts Download Modal Trigger */}
          <div className="relative">
            <button
                onClick={() => setShowDownloads(!showDownloads)}
                className="flex items-center gap-2 px-4 py-2 bg-brand-orange/10 hover:bg-brand-orange/20 text-brand-orange rounded-lg border border-brand-orange/30 transition-all text-sm font-semibold hover:shadow-lg hover:shadow-brand-orange/10"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download Artifacts
            </button>

            {/* Modal/Popover */}
            {showDownloads && (
                <div className="absolute top-full left-0 mt-2 w-64 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden backdrop-blur-3xl p-4">
                    <div className="flex justify-between items-center mb-3 pb-2 border-b border-white/10">
                        <h4 className="text-white text-sm font-bold">Select File</h4>
                        <button onClick={() => setShowDownloads(false)} className="text-white/40 hover:text-white">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                    
                    <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
                        {artifacts && artifacts.length > 0 ? (
                            artifacts.map((file) => (
                                <a 
                                    key={file.name}
                                    href={file.url} 
                                    download 
                                    className="flex items-center gap-3 px-3 py-2 bg-white/5 hover:bg-white/10 text-white/80 hover:text-brand-orange rounded-lg transition-colors text-xs group"
                                    title={`Download ${file.name}`}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-brand-orange/50 group-hover:text-brand-orange" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    <span className="truncate">{file.name}</span>
                                </a>
                            ))
                        ) : (
                            <span className="text-white/30 text-xs italic text-center py-2">No artifacts available</span>
                        )}
                    </div>
                </div>
            )}
          </div>

          <label className="flex items-center space-x-3 cursor-pointer group">
              <input 
                  type="checkbox" 
                  checked={logScale} 
                  onChange={(e) => setLogScale(e.target.checked)}
                  className="w-5 h-5 rounded border-white/30 bg-white/10 text-brand-orange focus:ring-offset-0 focus:ring-brand-orange transition-colors"
              />
              <span className="text-white/80 font-medium group-hover:text-white transition-colors">Logarithmic Scale</span>
          </label>
      </div>

      {/* Mobility Chart */}
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-xl">
        <h3 className="text-lg font-bold text-white mb-4 tracking-wide">Mobility vs {xLabel.split(' ')[0]}</h3>
        <div className="h-80 w-full">
            <Plot
                data={[
                {
                    x: xData,
                    y: muData,
                    error_y: {
                        type: 'data',
                        array: muErrData,
                        visible: true,
                        color: 'rgba(251, 121, 11, 0.5)' // Orange weak
                    },
                    type: 'scatter',
                    mode: 'lines+markers',
                    marker: { color: '#FB790B', size: 8 }, // Gold
                    line: { color: '#FB790B', width: 3 },
                    name: 'Mobility',
                },
                ]}
                layout={{
                    ...commonLayout,
                    yaxis: { 
                        ...commonLayout.yaxis, 
                        title: { text: 'Mobility, μ (cm<sup>2</sup>/V.s)', font: { color: '#ffffff' }, standoff: 20 },
                        type: logScale ? 'log' : 'linear',
                        exponentformat: 'power',
                        showexponent: 'all'
                    }
                }}
                config={{ responsive: true, displayModeBar: true }}
                style={{ width: '100%', height: '100%' }}
                useResizeHandler={true}
            />
        </div>
      </div>

      {/* Diffusion Chart */}
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-xl">
        <h3 className="text-lg font-bold text-white mb-4 tracking-wide">Diffusion vs {xLabel.split(' ')[0]}</h3>
        <div className="h-80 w-full">
            <Plot
                data={[
                {
                    x: xData,
                    y: dData,
                    error_y: {
                        type: 'data',
                        array: dErrData,
                        visible: true,
                        color: 'rgba(18, 5, 173, 0.5)' // Blue weak
                    },
                    type: 'scatter',
                    mode: 'lines+markers',
                    marker: { color: '#1205AD', size: 8 }, // Blue
                    line: { color: '#1205AD', width: 3 },
                    name: 'Diffusion Coeff',
                },
                ]}
                layout={{
                    ...commonLayout,
                    yaxis: { 
                        ...commonLayout.yaxis, 
                        title: { text: 'Diffusion Coefficient, D (cm<sup>2</sup>/s)', font: { color: '#ffffff' }, standoff: 20 },
                        type: logScale ? 'log' : 'linear',
                        exponentformat: 'power',
                        showexponent: 'all'
                    }
                }}
                config={{ responsive: true, displayModeBar: true }}
                style={{ width: '100%', height: '100%' }}
                useResizeHandler={true}
            />
        </div>
      </div>

      {/* Energy Histogram Chart */}
      {energyHist && energyHist.length > 0 && (
        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-xl">
            <h3 className="text-lg font-bold text-white mb-4 tracking-wide">Site Energy Distribution (eV)</h3>
            <div className="h-80 w-full">
                <Plot
                    data={[
                    {
                        x: energyHist.map(d => d.bin),
                        y: energyHist.map(d => d.count),
                        type: 'bar',
                        marker: {
                            color: energyHist.map(d => d.bin), // Gradient effect substitute
                            colorscale: [[0, '#FB790B'], [1, '#7E2B03']], // Orange to Brown
                            showscale: false
                        },
                        name: 'Sites Energy',
                    },
                    ]}
                layout={{
                    ...commonLayout,
                    yaxis: { 
                        ...commonLayout.yaxis, 
                        title: { text: 'Count', font: { color: '#ffffff' }, standoff: 20 },
                        exponentformat: 'power',
                        showexponent: 'all'
                    },
                    xaxis: { 
                        ...commonLayout.xaxis, 
                        title: { text: 'Energy (eV)', font: { color: '#ffffff' } },
                        tickformat: '.2' 
                    }
                }}
                config={{ responsive: true, displayModeBar: true }}
                style={{ width: '100%', height: '100%' }}
                useResizeHandler={true}
                />
            </div>
        </div>
      )}

       {/* Data Table */}
       <div className="col-span-full bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-xl overflow-x-auto">
        <h3 className="text-lg font-bold text-white mb-4 tracking-wide">Raw Output</h3>
         <table className="w-full text-sm text-left text-white/90">
            <thead className="text-xs text-white/50 uppercase bg-white/5">
                <tr>
                    {allKeys.map(k => <th key={k} className="px-4 py-2">{k}</th>)}
                </tr>
            </thead>
            <tbody>
                {results.map((row, i) => (
                    <tr key={i} className="border-b border-gray-700 hover:bg-white/5">
                        {allKeys.map(k => <td key={k} className="px-4 py-2">{typeof row[k] === 'number' ? row[k].toExponential(3) : row[k]}</td>)}
                    </tr>
                ))}
            </tbody>
         </table>
       </div>

    </div>
  );
};

export default ResultsView;
