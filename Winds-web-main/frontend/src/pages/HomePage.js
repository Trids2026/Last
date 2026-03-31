import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useMotionValue, useTransform, useAnimationFrame } from 'framer-motion';
import { ArrowRight, Users, Award, BookOpen, Building, ChevronRight, Quote, Wrench, Palette, Monitor, Hammer, Layers, Briefcase } from 'lucide-react';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const HERO_IMAGE = "https://images.pexels.com/photos/4350202/pexels-photo-4350202.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";
const LOGO_URL = "https://customer-assets.emergentagent.com/job_05b29174-c45c-494f-850d-9b4e85a6c427/artifacts/iiy0l1p5_logo.png";

const trainingSkills = [
  { name: "Welding & Fabrication", icon: Wrench, color: "from-orange-500 to-red-500" },
  { name: "Graphics Design", icon: Palette, color: "from-purple-500 to-pink-500" },
  { name: "UI/UX Design", icon: Monitor, color: "from-blue-500 to-cyan-500" },
  { name: "Carpentry", icon: Hammer, color: "from-amber-500 to-yellow-500" },
  { name: "Tiling & POP", icon: Layers, color: "from-green-500 to-emerald-500" },
  { name: "Aluminum Fabrication", icon: Wrench, color: "from-slate-500 to-zinc-600" },
  { name: "Entrepreneurship", icon: Briefcase, color: "from-red-500 to-rose-500" },
];

const programs = [
  {
    title: "Tech Skills",
    description: "Graphics Design, UI/UX Design, and digital skills for the modern economy",
    icon: "💻",
    color: "bg-blue-500"
  },
  {
    title: "Vocational Skills",
    description: "Welding, Carpentry, Tiling, POP, and Aluminum Fabrication",
    icon: "🔧",
    color: "bg-amber-500"
  },
  {
    title: "Entrepreneurship",
    description: "Business development, financial literacy, and startup mentorship",
    icon: "📈",
    color: "bg-red-500"
  }
];

const testimonials = [
  {
    name: "Adebayo Oluwaseun",
    role: "Graphics Design Graduate",
    image: "https://images.unsplash.com/photo-1657448740120-001a2345ab81?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMzN8MHwxfHNlYXJjaHw0fHxhZnJpY2FuJTIwZW50cmVwcmVuZXVyJTIwbW9kZXJufGVufDB8fHx8MTc3NDM4OTM0M3ww&ixlib=rb-4.1.0&q=85",
    quote: "WINDS transformed my life. I went from unemployment to running my own design studio in just 8 months."
  },
  {
    name: "Chidinma Okafor",
    role: "UI/UX Designer",
    image: "https://images.pexels.com/photos/4350202/pexels-photo-4350202.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    quote: "The training was comprehensive and practical. I now work remotely for international clients."
  },
  {
    name: "Ibrahim Musa",
    role: "Welding & Fabrication",
    image: "https://images.pexels.com/photos/16850257/pexels-photo-16850257.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    quote: "I learned skills that are in high demand. Within weeks of graduation, I had multiple job offers."
  }
];

function AnimatedCounter({ end, duration = 2, suffix = "" }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    
    let startTime;
    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [isInView, end, duration]);

  return <span ref={ref}>{count}{suffix}</span>;
}

function HeroCard({ children, className = "" }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-100, 100], [10, -10]);
  const rotateY = useTransform(x, [-100, 100], [-10, 10]);

  const handleMouse = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - rect.left - rect.width / 2);
    y.set(e.clientY - rect.top - rect.height / 2);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      onMouseMove={handleMouse}
      onMouseLeave={handleMouseLeave}
      className={`perspective-1000 ${className}`}
    >
      {children}
    </motion.div>
  );
}

export default function HomePage() {
  const [stats, setStats] = useState({
    total_applications: 0,
    approved_graduates: 0,
    training_programs: 6,
    partner_organizations: 15,
    states_reached: 12
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get(`${API}/stats`);
        setStats(response.data);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="min-h-screen" data-testid="home-page">
      {/* Hero Section with 3D Blue, Red, Yellow Background and Logo Watermark */}
      <section className="relative min-h-screen flex items-center overflow-hidden" style={{
        background: 'linear-gradient(135deg, #1E40AF 0%, #2563EB 25%, #DC2626 50%, #FACC15 75%, #1E3A8A 100%)'
      }}>
        {/* Logo Watermark Background */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <img 
            src={LOGO_URL} 
            alt="" 
            className="w-[600px] h-auto opacity-[0.08] select-none"
            style={{ filter: 'brightness(2)' }}
          />
        </div>

        {/* 3D Animated layers */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Blue wave layer */}
          <motion.div
            animate={{ x: [-50, 50, -50], y: [-20, 20, -20] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-20 -left-20 w-[600px] h-[600px] rounded-full opacity-60"
            style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.8) 0%, rgba(37,99,235,0) 70%)' }}
          />
          {/* Red wave layer */}
          <motion.div
            animate={{ x: [30, -30, 30], y: [20, -20, 20] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-1/4 right-0 w-[500px] h-[500px] rounded-full opacity-50"
            style={{ background: 'radial-gradient(circle, rgba(220,38,38,0.7) 0%, rgba(220,38,38,0) 70%)' }}
          />
          {/* Yellow wave layer */}
          <motion.div
            animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0.8, 0.5] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-0 left-1/4 w-[700px] h-[400px] rounded-full"
            style={{ background: 'radial-gradient(ellipse, rgba(250,204,21,0.6) 0%, rgba(250,204,21,0) 70%)' }}
          />
          {/* Additional blue depth */}
          <motion.div
            animate={{ y: [-30, 30, -30] }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-20 right-1/4 w-[400px] h-[400px] rounded-full opacity-40"
            style={{ background: 'radial-gradient(circle, rgba(30,64,175,0.8) 0%, rgba(30,64,175,0) 70%)' }}
          />
          {/* Floating 3D shapes */}
          <motion.div
            animate={{ rotateZ: [0, 360] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute top-20 left-[15%] w-32 h-32 border-4 border-white/20 rounded-2xl"
            style={{ transform: 'perspective(500px) rotateX(45deg)' }}
          />
          <motion.div
            animate={{ rotateZ: [360, 0] }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            className="absolute bottom-40 right-[20%] w-24 h-24 border-4 border-yellow-400/30 rounded-full"
          />
          {/* Sparkle effects */}
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              animate={{ 
                opacity: [0, 1, 0],
                scale: [0.5, 1, 0.5]
              }}
              transition={{ 
                duration: 2 + i * 0.5, 
                repeat: Infinity, 
                delay: i * 0.3,
                ease: "easeInOut"
              }}
              className="absolute w-2 h-2 bg-white rounded-full"
              style={{
                top: `${20 + i * 12}%`,
                left: `${10 + i * 15}%`,
                boxShadow: '0 0 10px 2px rgba(255,255,255,0.5)'
              }}
            />
          ))}
          {/* Gradient overlay for depth */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/20" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Text Content */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <span className="inline-block px-4 py-2 bg-white/20 backdrop-blur-sm text-white rounded-full text-sm font-medium mb-6 tracking-wide uppercase border border-white/30">
                Empowering Nigerian Youth
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight tracking-tight mb-6 drop-shadow-lg">
                Building Skills,{' '}
                <span className="text-yellow-300">Transforming</span>{' '}
                <span className="text-red-300">Lives</span>
              </h1>
              <p className="text-lg text-white/90 leading-relaxed mb-8 max-w-xl">
                Winifred and Sophie Empowerment Initiatives (WINDS) equips young Nigerians 
                aged 18-35 with practical tech and vocational skills for sustainable employment 
                and entrepreneurship.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/apply"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-yellow-400 text-slate-900 font-semibold rounded-full hover:bg-yellow-300 transition-all duration-300 hover:shadow-lg hover:shadow-yellow-400/40"
                  data-testid="hero-apply-btn"
                >
                  Apply Now
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/programs"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-white/20 backdrop-blur-sm text-white font-semibold rounded-full hover:bg-white/30 transition-all duration-300 border border-white/30"
                  data-testid="hero-programs-btn"
                >
                  Explore Programs
                </Link>
              </div>
            </motion.div>

            {/* Hero Image with 3D effect */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="hidden lg:block"
            >
              <HeroCard>
                <div className="relative">
                  <div className="absolute -inset-4 rounded-3xl blur-2xl opacity-50" style={{
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(250,204,21,0.4) 50%, rgba(255,255,255,0.3) 100%)'
                  }} />
                  <img
                    src={HERO_IMAGE}
                    alt="Youth empowerment"
                    className="relative rounded-3xl shadow-2xl w-full object-cover border-4 border-white/30"
                  />
                  {/* Floating badge */}
                  <motion.div
                    animate={{ y: [-10, 10, -10] }}
                    transition={{ duration: 4, repeat: Infinity }}
                    className="absolute -bottom-6 -left-6 bg-white rounded-2xl p-4 shadow-xl border-l-4 border-yellow-400"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                        <Users className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-slate-900">500+</p>
                        <p className="text-sm text-slate-500">Lives Changed</p>
                      </div>
                    </div>
                  </motion.div>
                  {/* Second floating badge */}
                  <motion.div
                    animate={{ y: [10, -10, 10] }}
                    transition={{ duration: 5, repeat: Infinity }}
                    className="absolute -top-4 -right-4 bg-red-500 text-white rounded-xl px-4 py-2 shadow-xl"
                  >
                    <p className="text-sm font-bold">100% Free</p>
                  </motion.div>
                </div>
              </HeroCard>
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <div className="w-6 h-10 border-2 border-white/40 rounded-full flex justify-center pt-2">
            <div className="w-1.5 h-3 bg-yellow-400 rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* Sliding Skills Banner */}
      <section className="py-6 bg-slate-900 overflow-hidden">
        <div className="relative">
          <motion.div
            animate={{ x: [0, -1920] }}
            transition={{ 
              duration: 25, 
              repeat: Infinity, 
              ease: "linear"
            }}
            className="flex gap-8 whitespace-nowrap"
          >
            {/* Double the items for seamless loop */}
            {[...trainingSkills, ...trainingSkills, ...trainingSkills].map((skill, index) => (
              <div 
                key={index}
                className={`flex items-center gap-3 px-6 py-3 rounded-full bg-gradient-to-r ${skill.color} shadow-lg`}
              >
                <skill.icon className="w-5 h-5 text-white" />
                <span className="text-white font-semibold text-sm">{skill.name}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-slate-50 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: "Youth Trained", value: stats.approved_graduates || 250, icon: Users, color: "text-blue-600", bgColor: "bg-blue-50" },
              { label: "Training Programs", value: stats.training_programs, icon: BookOpen, color: "text-yellow-600", bgColor: "bg-yellow-50" },
              { label: "Partner Organizations", value: stats.partner_organizations, icon: Building, color: "text-red-600", bgColor: "bg-red-50" },
              { label: "States Reached", value: stats.states_reached, icon: Award, color: "text-blue-600", bgColor: "bg-blue-50" }
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`stat-card text-center ${stat.bgColor} border-b-4 ${index % 3 === 0 ? 'border-blue-500' : index % 3 === 1 ? 'border-yellow-400' : 'border-red-500'}`}
                data-testid={`stat-${stat.label.toLowerCase().replace(' ', '-')}`}
              >
                <stat.icon className={`w-8 h-8 ${stat.color} mx-auto mb-3`} />
                <p className="text-4xl font-bold text-slate-900 mb-1">
                  <AnimatedCounter end={stat.value} suffix="+" />
                </p>
                <p className="text-slate-500 text-sm">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Programs Overview */}
      <section className="py-24 section-pattern" data-testid="programs-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-blue-600 font-semibold uppercase tracking-wider text-sm">What We Offer</span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mt-3 tracking-tight">
              Our Training Programs
            </h2>
            <p className="text-slate-600 mt-4 max-w-2xl mx-auto">
              Comprehensive skill development programs designed to equip you for success in today's economy
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {programs.map((program, index) => (
              <motion.div
                key={program.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="program-card group"
                data-testid={`program-card-${index}`}
              >
                <div className={`w-16 h-16 ${program.color} rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  {program.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{program.title}</h3>
                <p className="text-slate-600 leading-relaxed mb-4">{program.description}</p>
                <Link
                  to="/training"
                  className="inline-flex items-center text-blue-600 font-medium hover:gap-3 gap-2 transition-all"
                >
                  Learn More <ChevronRight className="w-4 h-4" />
                </Link>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/programs"
              className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 text-white font-semibold rounded-full hover:bg-blue-700 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/30"
              data-testid="view-all-programs-btn"
            >
              View All Programs
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-slate-900" data-testid="testimonials-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-amber-400 font-semibold uppercase tracking-wider text-sm">Success Stories</span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mt-3 tracking-tight">
              Hear From Our Graduates
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-slate-800 rounded-2xl p-8 relative"
                data-testid={`testimonial-${index}`}
              >
                <Quote className="w-10 h-10 text-amber-500/30 absolute top-6 right-6" />
                <p className="text-slate-300 leading-relaxed mb-6 relative z-10">
                  "{testimonial.quote}"
                </p>
                <div className="flex items-center gap-4">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-14 h-14 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-semibold text-white">{testimonial.name}</p>
                    <p className="text-sm text-slate-400">{testimonial.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden" style={{
        background: 'linear-gradient(135deg, #1E40AF 0%, #2563EB 50%, #1E3A8A 100%)'
      }}>
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl" style={{ background: 'radial-gradient(circle, rgba(250,204,21,0.3) 0%, transparent 70%)' }} />
          <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full blur-3xl" style={{ background: 'radial-gradient(circle, rgba(239,68,68,0.3) 0%, transparent 70%)' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full blur-3xl opacity-20" style={{ background: 'radial-gradient(circle, #FACC15 0%, transparent 70%)' }} />
        </div>
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight mb-6">
              Ready to <span className="text-yellow-400">Transform</span> Your Future?
            </h2>
            <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
              Join hundreds of young Nigerians who have gained valuable skills and 
              transformed their lives through our programs.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/apply"
                className="inline-flex items-center gap-2 px-8 py-4 bg-yellow-400 text-slate-900 font-semibold rounded-full hover:bg-yellow-300 transition-all duration-300 hover:shadow-lg hover:shadow-yellow-400/30"
                data-testid="cta-apply-btn"
              >
                Start Your Application
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-8 py-4 bg-red-500 text-white font-semibold rounded-full hover:bg-red-600 transition-all duration-300 hover:shadow-lg hover:shadow-red-500/30"
                data-testid="cta-contact-btn"
              >
                Contact Us
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
