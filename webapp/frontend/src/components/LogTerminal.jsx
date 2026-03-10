import React, { useEffect, useRef } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';

const LogTerminal = React.forwardRef((props, ref) => {
    const terminalRef = useRef(null);
    const xtermRef = useRef(null);
    const wsRef = useRef(null);

    React.useImperativeHandle(ref, () => ({
        clear: () => {
             if (xtermRef.current) {
                 xtermRef.current.clear();
                 // Re-write the connected message
                 xtermRef.current.writeln('\x1b[32mConnected to Log Stream...\x1b[0m');
             }
        }
    }));

    useEffect(() => {
        // Initialize Terminal
        const term = new Terminal({
            cursorBlink: true,
            fontSize: 14,
            fontFamily: 'Menlo, Monaco, "Courier New", monospace',
            theme: {
                background: '#000000', // transparent-ish via fit? No, xterm needs solid mostly, but can do rgba? Let's stick to dark but maybe adjust.
                foreground: '#FFFFFF', 
            },
            rows: 15, // Default height
            convertEol: true, // Handle \n vs \r\n
        });

        const fitAddon = new FitAddon();
        term.loadAddon(fitAddon);

        if (terminalRef.current) {
            term.open(terminalRef.current);
            fitAddon.fit();
        }

        xtermRef.current = term;

        // Connect to WebSocket
        const getWebSocketUrl = () => {
            if (import.meta.env.DEV) {
                return 'ws://localhost:8000/ws/logs';
            }
            const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
            return `${protocol}://${window.location.host}/ws/logs`;
        };

        const wsUrl = getWebSocketUrl();
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
            term.writeln('\x1b[32mConnected to Log Stream...\x1b[0m');
        };

        ws.onmessage = (event) => {
            term.write(event.data);
        };

        ws.onclose = () => {
            term.writeln('\x1b[31mConnection closed.\x1b[0m');
        };

        ws.onerror = (error) => {
            term.writeln(`\x1b[31mError: ${error.message}\x1b[0m`);
        };

        // Resize observer
        const resizeObserver = new ResizeObserver(() => {
            fitAddon.fit();
        });
        
        if (terminalRef.current) {
            resizeObserver.observe(terminalRef.current);
        }

        return () => {
            ws.close();
            term.dispose();
            resizeObserver.disconnect();
        };
    }, []);

    return (
        <div className="w-full mt-4 border border-white/10 rounded-lg overflow-hidden shadow-lg bg-black/40 backdrop-blur-sm">
            <div className="bg-white/5 px-4 py-2 text-xs text-white/50 border-b border-white/10 flex justify-between items-center font-mono">
                <span>TERMINAL OUTPUT</span>
                <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
            </div>
            <div 
                ref={terminalRef} 
                style={{ height: '300px', width: '100%' }} 
            />
        </div>
    );
});

export default LogTerminal;
