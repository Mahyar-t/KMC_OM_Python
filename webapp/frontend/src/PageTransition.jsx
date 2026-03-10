import { motion } from 'framer-motion';

const pageVariants = {
    initial: {
        opacity: 0,
        filter: 'blur(10px)',
        scale: 0.98
    },
    enter: {
        opacity: 1,
        filter: 'blur(0px)',
        scale: 1,
        transition: {
            duration: 0.4,
            ease: [0.22, 1, 0.36, 1] // Custom easing for premium feel
        }
    },
    exit: {
        opacity: 0,
        filter: 'blur(5px)',
        scale: 0.99,
        transition: {
            duration: 0.2,
            ease: "easeInOut"
        }
    }
};

const PageTransition = ({ children, className = "" }) => {
    return (
        <motion.div
            initial="initial"
            animate="enter"
            exit="exit"
            variants={pageVariants}
            className={`w-full h-full ${className}`}
        >
            {children}
        </motion.div>
    );
};

export default PageTransition;
