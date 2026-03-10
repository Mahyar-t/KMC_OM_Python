import React from 'react';

const Footer = () => {
    const year = new Date().getFullYear();
    return (
        <footer className="w-full py-6 text-center text-white/40 text-sm font-light tracking-wide mt-auto z-50 relative">
            <p>&copy; {year} HALIDEON. All rights reserved.</p>
        </footer>
    );
};

export default Footer;
