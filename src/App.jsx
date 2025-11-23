import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Github, 
  Linkedin, 
  Mail, 
  Phone, 
  Code, 
  Database, 
  Layout, 
  Server, 
  ExternalLink, 
  ChevronDown, 
  Download,
  Terminal,
  Cpu,
  Globe,
  Award,
  BookOpen,
  Send,
  MapPin,
  Calendar,
  Layers,
  ArrowUp,
  Sparkles,
  Zap
} from 'lucide-react';

/**
 * --- ADVANCED HOOKS & UTILITIES ---
 */

// Hook: Track Mouse Position globally or relative to element
const useMousePosition = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const updateMousePosition = (ev) => {
      setMousePosition({ x: ev.clientX, y: ev.clientY });
    };
    window.addEventListener('mousemove', updateMousePosition);
    return () => window.removeEventListener('mousemove', updateMousePosition);
  }, []);
  return mousePosition;
};

// Hook: Intersection Observer
const useOnScreen = (ref, rootMargin = "0px") => {
  const [isIntersecting, setIntersecting] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setIntersecting(entry.isIntersecting),
      { rootMargin }
    );
    if (ref.current) observer.observe(ref.current);
    return () => {
      if (ref.current) observer.unobserve(ref.current);
    };
  }, [ref, rootMargin]);
  return isIntersecting;
};

/**
 * --- ADVANCED UI COMPONENTS ---
 */

// Component: Scroll Reveal with varied animations
const ScrollReveal = ({ children, className = "", delay = 0, animation = "fade-up", duration = 1000 }) => {
  const ref = useRef(null);
  const onScreen = useOnScreen(ref, "-50px");
  
  const getAnimationClass = () => {
    switch(animation) {
      case "fade-up": return onScreen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12";
      case "fade-in": return onScreen ? "opacity-100 scale-100" : "opacity-0 scale-95";
      case "slide-left": return onScreen ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-12";
      case "slide-right": return onScreen ? "opacity-100 translate-x-0" : "opacity-0 translate-x-12";
      case "blur-in": return onScreen ? "opacity-100 blur-0" : "opacity-0 blur-md";
      default: return onScreen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12";
    }
  };

  return (
    <div 
      ref={ref} 
      className={`transition-all cubic-bezier(0.2, 0.8, 0.2, 1) ${getAnimationClass()} ${className}`}
      style={{ transitionDuration: `${duration}ms`, transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

// Component: 3D Tilt Card
// Adds a 3D perspective tilt effect on hover based on mouse position
const TiltCard = ({ children, className = "" }) => {
  const cardRef = useRef(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = ((y - centerY) / centerY) * -10; // Max rotation deg
    const rotateY = ((x - centerX) / centerX) * 10;

    setRotation({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotation({ x: 0, y: 0 });
  };

  return (
    <div 
      ref={cardRef}
      onMouseMove={(e) => { setIsHovered(true); handleMouseMove(e); }}
      onMouseLeave={handleMouseLeave}
      className={`transition-transform duration-200 ease-out preserve-3d ${className}`}
      style={{ 
        transform: isHovered 
          ? `perspective(1000px) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg) scale3d(1.02, 1.02, 1.02)` 
          : 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
      }}
    >
      {children}
    </div>
  );
};

// Component: Spotlight Card
// Adds a radial gradient that follows the mouse
const SpotlightCard = ({ children, className = "", spotlightColor = "rgba(99, 102, 241, 0.15)" }) => {
  const divRef = useRef(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e) => {
    if (!divRef.current) return;
    const rect = divRef.current.getBoundingClientRect();
    setPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      ref={divRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        className="pointer-events-none absolute -inset-px opacity-0 transition duration-300"
        style={{
          opacity,
          background: `radial-gradient(600px circle at ${position.x}px ${position.y}px, ${spotlightColor}, transparent 40%)`,
        }}
      />
      {children}
    </div>
  );
};

// Component: Magnetic Button
// Button that sticks slightly to the cursor
const MagneticButton = ({ children, className = "", strength = 20 }) => {
  const ref = useRef(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const { clientX, clientY } = e;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const x = (clientX - (left + width / 2)) / strength;
    const y = (clientY - (top + height / 2)) / strength;
    setPosition({ x, y });
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
      className={`transition-transform duration-200 ease-out cursor-pointer ${className}`}
    >
      {children}
    </div>
  );
};

// Component: Typewriter Effect
const Typewriter = ({ text, delay = 0 }) => {
  const [displayText, setDisplayText] = useState('');
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(timeout);
  }, [delay]);

  useEffect(() => {
    if (!started) return;
    let i = 0;
    const interval = setInterval(() => {
      setDisplayText(text.substring(0, i + 1));
      i++;
      if (i > text.length) clearInterval(interval);
    }, 50); // Speed
    return () => clearInterval(interval);
  }, [text, started]);

  return <span>{displayText}</span>;
};

// Component: Background Noise Texture
const NoiseTexture = () => (
  <div className="fixed inset-0 pointer-events-none z-[100] opacity-[0.03] mix-blend-overlay">
    <svg className="w-full h-full">
      <filter id="noise">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
      </filter>
      <rect width="100%" height="100%" filter="url(#noise)" />
    </svg>
  </div>
);

// Component: Background Grid
const GridBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
  </div>
);

/**
 * --- MAIN SECTIONS ---
 */

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: "About", href: "#about" },
    { name: "Experience", href: "#experience" },
    { name: "Projects", href: "#projects" },
    { name: "Contact", href: "#contact" },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-white/80 backdrop-blur-lg shadow-sm py-3 border-b border-slate-200/50" : "bg-transparent py-6"}`}>
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        <MagneticButton strength={10}>
          <a href="#" className="text-2xl font-bold text-slate-900 tracking-tighter flex items-center gap-2 group">
            <div className="relative w-10 h-10">
              <div className="absolute inset-0 bg-indigo-600 rounded-xl rotate-0 group-hover:rotate-12 transition-transform duration-300 opacity-20"></div>
              <div className="absolute inset-0 bg-indigo-600 rounded-xl flex items-center justify-center text-white text-sm shadow-lg shadow-indigo-200 z-10">
                PP
              </div>
            </div>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600">Prathmesh.dev</span>
          </a>
        </MagneticButton>

        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <MagneticButton key={link.name}>
              <a 
                href={link.href} 
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-indigo-600 hover:bg-indigo-50/50 rounded-full transition-all"
              >
                {link.name}
              </a>
            </MagneticButton>
          ))}
          <div className="ml-4">
            <MagneticButton>
              <a href="#contact" className="px-6 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-full hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-200 flex items-center gap-2">
                Hire Me <Zap className="w-3 h-3 fill-current" />
              </a>
            </MagneticButton>
          </div>
        </div>
      </div>
    </nav>
  );
};

const Hero = () => {
  const mouse = useMousePosition();
  
  return (
    <section className="relative min-h-screen flex items-center pt-20 overflow-hidden bg-slate-50/50">
      <GridBackground />
      <NoiseTexture />
      
      {/* Interactive Background Gradient Orbs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div 
          className="absolute w-[800px] h-[800px] bg-indigo-200/20 rounded-full mix-blend-multiply filter blur-[100px] opacity-70 transition-transform duration-[2000ms] cubic-bezier(0.1, 0.7, 1.0, 0.1)"
          style={{ transform: `translate(${mouse.x * 0.02}px, ${mouse.y * 0.02}px)` }}
        />
        <div 
          className="absolute top-[20%] right-[-10%] w-[600px] h-[600px] bg-purple-200/20 rounded-full mix-blend-multiply filter blur-[100px] opacity-70 transition-transform duration-[3000ms] cubic-bezier(0.1, 0.7, 1.0, 0.1)"
          style={{ transform: `translate(${-mouse.x * 0.03}px, ${-mouse.y * 0.03}px)` }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10 grid lg:grid-cols-2 gap-16 items-center">
        <div>
          <ScrollReveal animation="fade-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 backdrop-blur-sm border border-indigo-100 text-indigo-600 text-xs font-bold uppercase tracking-wider mb-8 shadow-sm hover:shadow-md transition-all cursor-default hover:scale-105">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
              </span>
              Available for Full-Time Roles
            </div>
          </ScrollReveal>
          
          <ScrollReveal delay={100} animation="fade-up">
            <h1 className="text-5xl lg:text-7xl font-extrabold text-slate-900 tracking-tight leading-[1.1] mb-6">
              Building Scalable <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 animate-gradient-x">
                <Typewriter text="Digital Solutions." delay={500} />
              </span>
            </h1>
          </ScrollReveal>

          <ScrollReveal delay={200} animation="blur-in">
            <p className="text-lg text-slate-600 mb-8 max-w-lg leading-relaxed border-l-4 border-indigo-200 pl-6">
              I'm <span className="font-bold text-slate-900">Prathmesh Puranik</span>, a Full Stack Developer transforming complex requirements into clean, efficient code using <span className="text-indigo-600 font-medium">Java, SQL, and React</span>.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={300} className="flex flex-wrap gap-4">
            <MagneticButton>
              <a href="#projects" className="px-8 py-4 bg-slate-900 text-white font-medium rounded-full hover:bg-indigo-600 hover:shadow-xl hover:shadow-indigo-200 transition-all flex items-center gap-2 group">
                View Projects
                <ChevronDown className="w-4 h-4 group-hover:translate-y-1 transition-transform" />
              </a>
            </MagneticButton>
            <MagneticButton strength={15}>
              <a href="/Prathmesh_Puranik_Resume.pdf" download className="px-8 py-4 bg-white/80 backdrop-blur-sm border border-slate-200 text-slate-700 font-medium rounded-full hover:border-indigo-200 hover:bg-indigo-50/50 hover:text-indigo-600 transition-all flex items-center gap-2 shadow-sm">
                <Download className="w-4 h-4" />
                Download CV
              </a>
            </MagneticButton>
          </ScrollReveal>
          
          <ScrollReveal delay={400} className="mt-12 flex gap-6 text-slate-400 items-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-slate-300 mr-2">Connect:</span>
            {[
              { icon: Linkedin, href: "https://linkedin.com" },
              { icon: Github, href: "https://github.com" },
              { icon: Mail, href: "mailto:puranik2711psp@gmail.com" }
            ].map((social, idx) => (
              <MagneticButton key={idx} strength={30}>
                <a href={social.href} className="p-3 rounded-full bg-white border border-slate-100 hover:border-indigo-100 hover:text-indigo-600 hover:shadow-lg transition-all block">
                  <social.icon className="w-5 h-5" />
                </a>
              </MagneticButton>
            ))}
          </ScrollReveal>
        </div>

        <div className="relative hidden lg:block perspective-1000">
          <ScrollReveal animation="fade-in" delay={300}>
            <TiltCard>
              <div className="relative w-full aspect-square max-w-xl mx-auto">
                {/* Decorative Rings */}
                <div className="absolute inset-0 border border-slate-200 rounded-full scale-90 opacity-50 animate-[spin_10s_linear_infinite]"></div>
                <div className="absolute inset-0 border border-indigo-100 rounded-full scale-75 opacity-50 animate-[spin_15s_linear_infinite_reverse]"></div>
                
                {/* Main Card */}
                <div className="absolute inset-0 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-[2rem] rotate-6 opacity-20 blur-2xl transform scale-95"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-auto bg-white/60 backdrop-blur-xl rounded-[2rem] shadow-2xl border border-white/50 overflow-hidden flex flex-col z-20 transition-all duration-300 group hover:shadow-indigo-200/50">
                  <div className="h-10 bg-white/50 border-b border-slate-100/50 flex items-center px-6 gap-2">
                    <div className="w-3 h-3 rounded-full bg-rose-400"></div>
                    <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                    <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
                    <div className="ml-auto text-xs text-slate-400 font-mono flex items-center gap-1">
                       <Terminal className="w-3 h-3" /> prathmesh.java
                    </div>
                  </div>
                  <div className="p-8 font-mono text-sm leading-relaxed relative">
                     {/* Background code pattern */}
                     <div className="absolute right-0 top-10 opacity-5 pointer-events-none">
                       <Code className="w-48 h-48" />
                     </div>
                     
                     <div className="space-y-1">
                      <p className="text-purple-600">public class <span className="text-amber-600">SoftwareEngineer</span> <span className="text-slate-500">{`{`}</span></p>
                      <p className="pl-6 text-slate-500 text-xs italic">// Defining core attributes</p>
                      <p className="pl-6"><span className="text-rose-500">String</span> name = <span className="text-emerald-600">"Prathmesh Puranik"</span>;</p>
                      <p className="pl-6"><span className="text-rose-500">String</span> role = <span className="text-emerald-600">"Full Stack Intern"</span>;</p>
                      <p className="pl-6"><span className="text-rose-500">String</span> focus = <span className="text-emerald-600">"Backend & DB Optimization"</span>;</p>
                      <br/>
                      <p className="pl-6 text-indigo-600">public void <span className="text-amber-600">createImpact</span>() <span className="text-slate-500">{`{`}</span></p>
                      <p className="pl-12 text-slate-700 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span> optimizeSQLQueries();</p>
                      <p className="pl-12 text-slate-700">buildScalableAPIs();</p>
                      <p className="pl-12 text-slate-700">solveComplexProblems();</p>
                      <p className="pl-6 text-slate-500">{`}`}</p>
                      <p className="text-slate-500">{`}`}</p>
                     </div>
                  </div>

                  {/* Animated Floating Badges */}
                  <div className="absolute -right-4 top-20 animate-bounce animation-delay-1000 bg-white/80 backdrop-blur-md p-3 rounded-xl shadow-lg border border-indigo-50 flex items-center gap-2">
                      <Database className="w-5 h-5 text-indigo-600" />
                      <span className="text-xs font-bold text-slate-700">SQL Master</span>
                  </div>
                  <div className="absolute -left-4 bottom-20 animate-bounce animation-delay-500 bg-white/80 backdrop-blur-md p-3 rounded-xl shadow-lg border border-indigo-50 flex items-center gap-2">
                      <Cpu className="w-5 h-5 text-rose-500" />
                      <span className="text-xs font-bold text-slate-700">Algorithms</span>
                  </div>
                </div>
              </div>
            </TiltCard>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};

// Component: Advanced Dual Marquee
const TechStack = () => {
  const skills = [
    { name: "Java", icon: <Code className="w-5 h-5" /> },
    { name: "SQL", icon: <Database className="w-5 h-5" /> },
    { name: "React.js", icon: <Layout className="w-5 h-5" /> },
    { name: "Node.js", icon: <Server className="w-5 h-5" /> },
    { name: "JavaScript", icon: <Terminal className="w-5 h-5" /> },
    { name: "HTML/CSS", icon: <Globe className="w-5 h-5" /> },
    { name: "Algorithms", icon: <Cpu className="w-5 h-5" /> },
    { name: "Relational DB", icon: <Database className="w-5 h-5" /> },
  ];

  return (
    <div className="py-12 bg-white border-y border-slate-100 overflow-hidden relative">
      <div className="absolute left-0 top-0 h-full w-32 bg-gradient-to-r from-white to-transparent z-10"></div>
      <div className="absolute right-0 top-0 h-full w-32 bg-gradient-to-l from-white to-transparent z-10"></div>
      
      {/* Row 1: Left */}
      <div className="flex gap-12 animate-marquee whitespace-nowrap mb-6 hover:[animation-play-state:paused]">
        {[...skills, ...skills, ...skills, ...skills].map((skill, i) => (
          <div key={i} className="flex items-center gap-3 text-slate-500 font-medium text-lg group cursor-default">
            <span className="text-indigo-600 p-2 bg-indigo-50 rounded-lg group-hover:scale-110 transition-transform duration-300 shadow-sm">{skill.icon}</span>
            <span className="group-hover:text-slate-900 transition-colors">{skill.name}</span>
          </div>
        ))}
      </div>

      {/* Row 2: Right */}
      <div className="flex gap-12 animate-marquee-reverse whitespace-nowrap hover:[animation-play-state:paused]">
        {[...skills, ...skills, ...skills, ...skills].map((skill, i) => (
          <div key={`rev-${i}`} className="flex items-center gap-3 text-slate-500 font-medium text-lg group cursor-default">
            <span className="text-purple-600 p-2 bg-purple-50 rounded-lg group-hover:scale-110 transition-transform duration-300 shadow-sm">{skill.icon}</span>
            <span className="group-hover:text-slate-900 transition-colors">{skill.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const About = () => {
  return (
    <section id="about" className="py-32 bg-slate-50 relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 relative z-10">
        <ScrollReveal>
          <div className="text-center mb-20">
            <h2 className="text-sm font-bold tracking-widest text-indigo-600 uppercase mb-3 bg-indigo-50 inline-block px-4 py-1 rounded-full border border-indigo-100">About Me</h2>
            <h3 className="text-3xl md:text-5xl font-extrabold text-slate-900 mb-6">Engineering With Purpose</h3>
            <p className="max-w-2xl mx-auto text-slate-500 text-lg">Bridging the gap between complex backend logic and intuitive frontend design.</p>
          </div>
        </ScrollReveal>

        <div className="grid lg:grid-cols-2 gap-16 items-start">
          <ScrollReveal animation="slide-right">
            <div className="prose prose-lg text-slate-600 leading-relaxed">
              <p className="mb-6 first-letter:text-5xl first-letter:font-bold first-letter:text-slate-900 first-letter:mr-2 first-letter:float-left">
                I am a final-year <strong className="text-slate-900 bg-yellow-100 px-1 rounded">Electronics & Telecommunication</strong> student at N.B. Navale College of Engineering. While my major is hardware-focused, my true passion lies in <strong className="text-indigo-600">Software Development</strong>.
              </p>
              <p className="mb-6">
                My journey involves deep-diving into <strong className="text-slate-900">Java and Relational Databases</strong>, building the backbone of robust applications. I don't just write code; I design systems that are clean, modular, and efficient.
              </p>
              <p>
                Currently interning at <strong className="text-slate-900">DK Techno</strong>, I bridge the gap between backend logic and frontend interactivity, ensuring seamless user experiences.
              </p>
              
              <div className="grid grid-cols-2 gap-6 mt-10">
                <SpotlightCard className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100 group">
                  <div className="relative z-10">
                    <div className="text-4xl font-black text-indigo-600 mb-2 group-hover:scale-110 transition-transform origin-left">8.25</div>
                    <div className="text-sm font-bold text-slate-900 uppercase tracking-wider">CGPA</div>
                    <div className="text-xs text-slate-400 mt-1">Consistent Academic Performer</div>
                  </div>
                </SpotlightCard>
                <SpotlightCard className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100 group">
                  <div className="relative z-10">
                    <div className="text-4xl font-black text-indigo-600 mb-2 group-hover:scale-110 transition-transform origin-left">4+</div>
                    <div className="text-sm font-bold text-slate-900 uppercase tracking-wider">Major Projects</div>
                    <div className="text-xs text-slate-400 mt-1">Full Stack & Algorithms</div>
                  </div>
                </SpotlightCard>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal animation="slide-left" delay={200}>
            <div className="relative pl-8 border-l-2 border-slate-200 space-y-12">
               {/* Timeline Item 1 */}
               <div className="relative group">
                 <div className="absolute -left-[41px] top-0 w-5 h-5 rounded-full bg-indigo-600 border-4 border-white shadow-md group-hover:scale-125 transition-transform"></div>
                 <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm group-hover:shadow-md transition-all relative">
                    <div className="absolute -left-2 top-2 w-4 h-4 bg-white rotate-45 border-l border-b border-slate-100"></div>
                    <h5 className="font-bold text-slate-900 text-lg">Bachelor of Engineering (E&TC)</h5>
                    <p className="text-indigo-600 font-medium text-sm mb-2">N.B. Navale College of Engineering • 2021-2025</p>
                    <div className="flex items-center gap-2 mt-3">
                       <span className="inline-block px-3 py-1 bg-green-50 text-green-700 text-xs font-bold rounded-full border border-green-100">CGPA: 8.25</span>
                       <Award className="w-4 h-4 text-yellow-500" />
                    </div>
                 </div>
               </div>

               {/* Timeline Item 2 */}
               <div className="relative group">
                 <div className="absolute -left-[41px] top-0 w-5 h-5 rounded-full bg-slate-300 border-4 border-white shadow-md group-hover:bg-indigo-400 transition-colors"></div>
                 <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm group-hover:shadow-md transition-all relative opacity-80 group-hover:opacity-100">
                    <div className="absolute -left-2 top-2 w-4 h-4 bg-white rotate-45 border-l border-b border-slate-100"></div>
                    <h5 className="font-bold text-slate-900 text-lg">HSC (Science)</h5>
                    <p className="text-slate-500 font-medium text-sm mb-2">N.K. Orchid Junior College • 2020-2021</p>
                    <span className="inline-block px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-full">Score: 84%</span>
                 </div>
               </div>

               {/* Timeline Item 3 */}
               <div className="relative group">
                 <div className="absolute -left-[41px] top-0 w-5 h-5 rounded-full bg-slate-300 border-4 border-white shadow-md group-hover:bg-indigo-400 transition-colors"></div>
                 <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm group-hover:shadow-md transition-all relative opacity-80 group-hover:opacity-100">
                    <div className="absolute -left-2 top-2 w-4 h-4 bg-white rotate-45 border-l border-b border-slate-100"></div>
                    <h5 className="font-bold text-slate-900 text-lg">SSC</h5>
                    <p className="text-slate-500 font-medium text-sm mb-2">Indian Model School • 2018-2019</p>
                     <span className="inline-block px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-full">Score: 75%</span>
                 </div>
               </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};

const Experience = () => {
  return (
    <section id="experience" className="py-32 bg-white relative">
       <GridBackground />
       <div className="max-w-5xl mx-auto px-6 relative z-10">
        <ScrollReveal>
          <div className="text-center mb-20">
             <h2 className="text-sm font-bold tracking-widest text-indigo-600 uppercase mb-3 bg-indigo-50 inline-block px-4 py-1 rounded-full border border-indigo-100">Career Path</h2>
            <h3 className="text-3xl md:text-5xl font-extrabold text-slate-900">Professional Experience</h3>
          </div>
        </ScrollReveal>

        <div className="relative">
          <ScrollReveal className="group">
            <div className="grid md:grid-cols-[1fr_auto_1fr] gap-8 items-start relative z-10">
              {/* Date & Location */}
              <div className="md:text-right pt-4">
                <h4 className="text-2xl font-bold text-slate-900">DK Techno</h4>
                <div className="flex flex-col md:items-end gap-1 mt-1">
                  <span className="text-indigo-600 font-bold flex items-center gap-1 bg-indigo-50 px-2 py-0.5 rounded text-sm"><MapPin className="w-3 h-3" /> Solapur, India</span>
                  <span className="text-slate-400 font-mono text-sm flex items-center gap-1 mt-1"><Calendar className="w-3 h-3" /> Jan 2025 - Apr 2025</span>
                </div>
              </div>
              
              {/* Center Line */}
              <div className="hidden md:flex flex-col items-center justify-stretch min-h-full">
                <div className="w-5 h-5 rounded-full bg-indigo-600 ring-4 ring-indigo-100 shadow-lg z-20 flex items-center justify-center">
                   <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
                <div className="w-0.5 grow bg-gradient-to-b from-indigo-200 to-transparent my-2 border-l border-dashed border-indigo-300"></div>
              </div>

              {/* Content Card with Spotlight */}
              <SpotlightCard className="bg-slate-50 p-8 rounded-2xl shadow-sm border border-slate-100 relative group-hover:-translate-y-1 transition-transform duration-300">
                <div className="absolute -left-2 top-8 w-4 h-4 bg-slate-50 rotate-45 border-l border-b border-slate-100 hidden md:block"></div>
                
                <div className="relative z-10">
                  <h5 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    Software Development Intern
                    <Sparkles className="w-4 h-4 text-yellow-500 animate-pulse" />
                  </h5>
                  
                  <ul className="space-y-4 mb-6">
                    <li className="flex gap-3 text-slate-600 text-sm leading-relaxed">
                      <div className="mt-1.5 min-w-[6px] h-[6px] rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]"></div>
                      <span>Designed and developed <strong className="text-slate-900">real-time web modules</strong> using Java and SQL, driving data-driven decisions.</span>
                    </li>
                    <li className="flex gap-3 text-slate-600 text-sm leading-relaxed">
                       <div className="mt-1.5 min-w-[6px] h-[6px] rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]"></div>
                      <span>Boosted database performance by optimizing <strong className="text-slate-900">SQL joins</strong> and refining schema designs.</span>
                    </li>
                    <li className="flex gap-3 text-slate-600 text-sm leading-relaxed">
                       <div className="mt-1.5 min-w-[6px] h-[6px] rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]"></div>
                      <span>Enhanced frontend interactivity by collaborating with cross-functional teams using HTML, CSS, and JS.</span>
                    </li>
                  </ul>

                  <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-200/50">
                    {['Java', 'SQL', 'HTML5', 'CSS3', 'JavaScript'].map((tech) => (
                      <span key={tech} className="px-3 py-1 bg-white text-slate-600 text-xs font-semibold rounded-md border border-slate-200 shadow-sm hover:border-indigo-300 hover:text-indigo-600 transition-colors cursor-default">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </SpotlightCard>
            </div>
          </ScrollReveal>
        </div>
       </div>
    </section>
  );
};

const ProjectCard = ({ title, desc, tags, icon: Icon, delay, status = "Completed" }) => (
  <ScrollReveal delay={delay}>
    <TiltCard className="h-full">
      <SpotlightCard className="group bg-white rounded-3xl p-8 h-full border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-indigo-100/30 flex flex-col relative overflow-hidden">
        {/* Background Decor */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-50 to-transparent rounded-bl-[80px] -mr-8 -mt-8 transition-transform group-hover:scale-110 duration-500 pointer-events-none"></div>
        
        <div className="relative z-10 flex-1">
          <div className="flex justify-between items-start mb-6">
            <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white group-hover:bg-indigo-600 transition-colors shadow-lg shadow-slate-200 group-hover:rotate-6 duration-300">
              <Icon className="w-7 h-7" />
            </div>
            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${status === 'Live' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-slate-50 text-slate-600 border-slate-100'}`}>
              {status}
            </span>
          </div>
          
          <h4 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-indigo-600 transition-colors">{title}</h4>
          <p className="text-slate-500 mb-6 leading-relaxed text-sm">
            {desc}
          </p>
          
          <div className="flex flex-wrap gap-2 mb-8">
            {tags.map((tag, i) => (
              <span key={i} className="px-3 py-1 bg-slate-50 text-slate-600 text-xs font-medium rounded-md border border-slate-200 group-hover:border-indigo-100 transition-colors">
                {tag}
              </span>
            ))}
          </div>
        </div>
        
        <div className="relative z-10 mt-auto pt-6 border-t border-slate-50 flex items-center justify-between">
           <span className="text-xs font-bold text-slate-400 group-hover:text-indigo-400 transition-colors">View Source</span>
           <a href="#" className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-600 hover:bg-indigo-600 hover:text-white transition-all transform hover:rotate-45 shadow-sm hover:shadow-lg hover:scale-110">
              <Github className="w-5 h-5" />
           </a>
        </div>
      </SpotlightCard>
    </TiltCard>
  </ScrollReveal>
);

const Projects = () => {
  return (
    <section id="projects" className="py-32 bg-slate-50 relative">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <h2 className="text-sm font-bold tracking-widest text-indigo-600 uppercase mb-3 bg-indigo-50 inline-block px-4 py-1 rounded-full border border-indigo-100">My Portfolio</h2>
              <h3 className="text-3xl md:text-5xl font-extrabold text-slate-900">Featured Projects</h3>
            </div>
            <p className="text-slate-500 max-w-sm md:text-right text-lg">
              Showcasing expertise in <span className="text-indigo-600 font-medium">algorithmic problem solving</span> and <span className="text-indigo-600 font-medium">full-stack development</span>.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 perspective-1000">
          <ProjectCard 
            title="Sudoku Solver" 
            desc="A high-performance algorithmic tool. Implemented optimized backtracking recursion to ensure minimal computation, solving complex puzzles in milliseconds."
            tags={["Java", "Backtracking", "Recursion", "DS & Algo"]}
            icon={Cpu}
            delay={0}
            status="Algorithm"
          />
          <ProjectCard 
            title="Product Aggregator" 
            desc="E-commerce scraping system using Python & SQL. Features intelligent ranking algorithms to recommend best products, visualized via a dynamic frontend."
            tags={["Python", "SQL", "Web Scraping", "Analytics"]}
            icon={Layers}
            delay={200}
            status="Full Stack"
          />
          <ProjectCard 
            title="Portfolio Website" 
            desc="Modern personal brand website. Built with React and Tailwind CSS, featuring a custom-built animation engine for high performance and smooth interactions."
            tags={["React", "Tailwind", "UX/UI", "Animation"]}
            icon={Layout}
            delay={400}
            status="Live"
          />
        </div>
      </div>
    </section>
  );
};

const ExtraCurricular = () => {
  return (
    <section className="py-32 bg-white relative overflow-hidden">
       {/* Skewed Background Slice */}
       <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-[600px] bg-slate-50 -z-10 skew-y-3 origin-left"></div>
       
      <div className="max-w-6xl mx-auto px-6">
         <div className="grid lg:grid-cols-2 gap-16">
            <ScrollReveal>
              <h3 className="text-2xl font-bold text-slate-900 mb-8 flex items-center gap-3">
                <div className="p-3 bg-indigo-600 rounded-xl text-white shadow-lg shadow-indigo-200"><Award className="w-6 h-6" /></div>
                Leadership Experience
              </h3>
              <div className="space-y-6">
                <SpotlightCard className="group p-8 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all cursor-default">
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-bold text-slate-900 text-xl group-hover:text-indigo-600 transition-colors">Team Leader</h4>
                      <span className="text-[10px] font-extrabold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-wider border border-indigo-100">Academic</span>
                    </div>
                    <p className="text-slate-600 text-sm leading-relaxed">Spearheaded a team of four in a major academic project. Managed agile timelines, delegated tasks based on strengths, and oversaw technical implementation.</p>
                  </div>
                </SpotlightCard>
                <SpotlightCard className="group p-8 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-xl hover:border-purple-100 transition-all cursor-default">
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-bold text-slate-900 text-xl group-hover:text-purple-600 transition-colors">Tournament Manager</h4>
                      <span className="text-[10px] font-extrabold text-purple-600 bg-purple-50 px-3 py-1 rounded-full uppercase tracking-wider border border-purple-100">Event</span>
                    </div>
                    <p className="text-slate-600 text-sm leading-relaxed">Organized the 'Valorant' tournament at DISTA-2K24. Managed logistics for 50+ participants, handled dispute resolution, and ensured smooth operations.</p>
                  </div>
                </SpotlightCard>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={200}>
              <h3 className="text-2xl font-bold text-slate-900 mb-8 flex items-center gap-3">
                <div className="p-3 bg-indigo-600 rounded-xl text-white shadow-lg shadow-indigo-200"><BookOpen className="w-6 h-6" /></div>
                Certifications & Courses
              </h3>
              <div className="space-y-4">
                 <div className="flex items-center gap-6 p-6 rounded-2xl border border-slate-100 bg-white hover:border-indigo-200 hover:shadow-lg transition-all group cursor-default">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-yellow-100 to-amber-100 flex items-center justify-center text-yellow-700 font-black text-xl group-hover:scale-110 group-hover:rotate-6 transition-transform shadow-inner">JS</div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-lg group-hover:text-indigo-600 transition-colors">MERN Stack Front To Back</h4>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">Full Stack React, Redux & Node.js</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-6 p-6 rounded-2xl border border-slate-100 bg-white hover:border-indigo-200 hover:shadow-lg transition-all group cursor-default">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-100 to-rose-100 flex items-center justify-center text-red-700 font-black text-xl group-hover:scale-110 group-hover:-rotate-6 transition-transform shadow-inner">CS</div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-lg group-hover:text-indigo-600 transition-colors">CS50 Harvard Online</h4>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">Computer Science Fundamentals</p>
                    </div>
                 </div>
              </div>
            </ScrollReveal>
         </div>
      </div>
    </section>
  );
};

const Contact = () => {
  return (
    <section id="contact" className="py-32 bg-slate-900 text-white relative overflow-hidden">
      {/* Dynamic Map-like Background */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-[20%] left-[10%] w-32 h-32 border border-white rounded-full"></div>
          <div className="absolute top-[20%] left-[10%] w-32 h-32 border border-white rounded-full animate-ping"></div>
          <div className="absolute bottom-[20%] right-[10%] w-48 h-48 border border-white rounded-full"></div>
          <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
             <defs>
               <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                 <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5"/>
               </pattern>
             </defs>
             <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
      </div>
      
      {/* Interactive Glow */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-600 rounded-full mix-blend-overlay filter blur-[100px] opacity-30 animate-pulse"></div>
      
      <div className="max-w-5xl mx-auto px-6 relative z-10">
        <ScrollReveal>
          <div className="text-center mb-16">
            <h2 className="text-sm font-bold tracking-widest text-indigo-400 uppercase mb-3">Get In Touch</h2>
            <h3 className="text-4xl md:text-5xl font-extrabold mb-6">Let's Build Something Amazing</h3>
            <p className="text-slate-400 max-w-xl mx-auto text-lg">I'm currently looking for new opportunities as a Software Developer. Have a project in mind? Let's discuss.</p>
          </div>
        </ScrollReveal>

        <div className="grid md:grid-cols-3 gap-8">
          <ScrollReveal delay={100} className="md:col-span-1 space-y-4">
             <div className="p-8 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all backdrop-blur-sm group">
                <Mail className="w-8 h-8 text-indigo-400 mb-6 group-hover:scale-110 transition-transform" />
                <h4 className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-2">Drop an email</h4>
                <a href="mailto:puranik2711psp@gmail.com" className="text-lg font-medium break-all hover:text-indigo-400 transition-colors">puranik2711psp@gmail.com</a>
             </div>
             <div className="p-8 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all backdrop-blur-sm group">
                <Phone className="w-8 h-8 text-emerald-400 mb-6 group-hover:scale-110 transition-transform" />
                <h4 className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-2">Give a call</h4>
                <a href="tel:+917385405889" className="text-lg font-medium hover:text-emerald-400 transition-colors">+91-7385405889</a>
             </div>
          </ScrollReveal>

          <ScrollReveal delay={200} className="md:col-span-2">
            <form 
              action="https://formsubmit.co/puranik2711psp@gmail.com" 
              method="POST"
              className="space-y-6 bg-white rounded-[2rem] p-8 md:p-10 text-slate-900 shadow-2xl relative overflow-hidden"
            >
               {/* FormSubmit Configuration */}
               <input type="hidden" name="_subject" value="New Portfolio Contact Submission" />
               <input type="hidden" name="_captcha" value="false" />
               <input type="hidden" name="_template" value="table" />

               <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-full -mr-10 -mt-10 z-0"></div>
              <div className="grid md:grid-cols-2 gap-6 relative z-10">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Name</label>
                  <input type="text" name="name" required className="w-full px-4 py-4 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-medium" placeholder="John Doe" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Email</label>
                  <input type="email" name="email" required className="w-full px-4 py-4 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-medium" placeholder="john@example.com" />
                </div>
              </div>
              <div className="space-y-2 relative z-10">
                <label className="text-sm font-bold text-slate-700">Message</label>
                <textarea name="message" required rows="4" className="w-full px-4 py-4 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-medium" placeholder="Tell me about your project..."></textarea>
              </div>
              <button type="submit" className="relative z-10 w-full py-5 bg-indigo-600 text-white font-bold text-lg rounded-xl hover:bg-indigo-700 hover:shadow-xl hover:shadow-indigo-200 transition-all flex justify-center items-center gap-2 group overflow-hidden">
                <span className="relative z-10 flex items-center gap-2">Send Message <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /></span>
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </button>
            </form>
          </ScrollReveal>
        </div>
      </div>
      
      <div className="text-center mt-24 text-slate-500 text-sm flex flex-col items-center gap-4">
        <p>&copy; 2025 Prathmesh Puranik. All rights reserved.</p>
      </div>
    </section>
  );
};

const ScrollToTop = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const toggleVisible = () => setVisible(window.scrollY > 300);
    window.addEventListener('scroll', toggleVisible);
    return () => window.removeEventListener('scroll', toggleVisible);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <button 
      onClick={scrollToTop}
      className={`fixed bottom-8 right-8 z-50 p-4 rounded-full bg-slate-900 text-white shadow-xl hover:bg-indigo-600 hover:scale-110 transition-all duration-300 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'}`}
    >
      <ArrowUp className="w-6 h-6" />
    </button>
  );
};

const CustomCursor = () => {
  const mouse = useMousePosition();
  const [isPointer, setIsPointer] = useState(false);

  useEffect(() => {
    const handleMouseOver = (e) => {
      if (e.target.tagName === 'A' || e.target.tagName === 'BUTTON' || e.target.closest('a') || e.target.closest('button')) {
        setIsPointer(true);
      } else {
        setIsPointer(false);
      }
    };
    window.addEventListener('mouseover', handleMouseOver);
    return () => window.removeEventListener('mouseover', handleMouseOver);
  }, []);

  return (
    <>
      <div 
        className="fixed top-0 left-0 w-8 h-8 border border-indigo-500 rounded-full pointer-events-none z-[9999] transition-transform duration-100 ease-out hidden md:block"
        style={{ 
          transform: `translate(${mouse.x - 16}px, ${mouse.y - 16}px) scale(${isPointer ? 1.5 : 1})`,
          opacity: isPointer ? 0.5 : 0.2
        }}
      />
      <div 
        className="fixed top-0 left-0 w-2 h-2 bg-indigo-600 rounded-full pointer-events-none z-[9999] transition-transform duration-75 ease-out hidden md:block"
        style={{ transform: `translate(${mouse.x - 4}px, ${mouse.y - 4}px)` }}
      />
    </>
  );
};

const App = () => {
  return (
    <div className="font-sans antialiased text-slate-900 bg-slate-50 selection:bg-indigo-200 selection:text-indigo-900 cursor-none md:cursor-auto">
      <CustomCursor />
      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes marquee-reverse {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0); }
        }
        .animate-marquee {
          animation: marquee 30s linear infinite;
        }
        .animate-marquee-reverse {
          animation: marquee-reverse 30s linear infinite;
        }
        @keyframes gradient-x {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient-x {
          background-size: 200% auto;
          animation: gradient-x 4s linear infinite;
        }
        .preserve-3d {
          transform-style: preserve-3d;
        }
        .perspective-1000 {
          perspective: 1000px;
        }
        html {
          scroll-behavior: smooth;
        }
      `}</style>

      <Navbar />
      <Hero />
      <TechStack />
      <About />
      <Experience />
      <Projects />
      <ExtraCurricular />
      <Contact />
      <ScrollToTop />
    </div>
  );
};

export default App;