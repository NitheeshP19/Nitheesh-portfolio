import React, { Suspense } from 'react';
import { Link } from 'react-router-dom';
import { Canvas } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  TrendingUp,
  Globe,
  Megaphone,
  Layers,
  Sparkles,
  CheckCircle2,
  Building2,
  BarChart3,
} from 'lucide-react';
import LiquidOrb from './VFX/LiquidOrb';
import TextReveal from './VFX/TextReveal';

const metrics = [
  {
    value: '₹1 Cr+',
    label: 'Real Estate Revenue',
    sublabel: 'Generated via digital marketing',
    accent: 'from-cyan-400 to-blue-500',
  },
  {
    value: '360°',
    label: 'Digital Growth',
    sublabel: 'Web, SaaS & performance ads',
    accent: 'from-blue-400 to-purple-500',
  },
  {
    value: '100%',
    label: 'Custom Built',
    sublabel: 'Tailored code & high-speed UI',
    accent: 'from-purple-400 to-pink-500',
  },
  {
    value: '24/7',
    label: 'Lead Pipelines',
    sublabel: 'Automated WhatsApp & CRM',
    accent: 'from-emerald-400 to-cyan-500',
  },
];

const capabilities = [
  {
    icon: Megaphone,
    title: 'Performance Digital Marketing',
    description:
      'ROI-driven Meta & Google Ads, local SEO, and high-converting funnels that have generated over ₹1 Crore+ in real estate revenue.',
    to: '/contact',
    cta: 'Grow Your Revenue',
  },
  {
    icon: Globe,
    title: 'Full-Stack Web Development',
    description:
      'Fast, mobile-first websites and custom web applications engineered with React, Node.js, and modern cloud architecture.',
    to: '/projects',
    cta: 'View Recent Projects',
  },
  {
    icon: Sparkles,
    title: 'SaaS & Product Engineering',
    description:
      'Purpose-built software products like Enamalio — our offline-first dental clinic OS designed for real-world clinics.',
    to: '/enamalio',
    cta: 'Explore Enamalio',
  },
  {
    icon: Layers,
    title: 'UI/UX & 3D Experiences',
    description:
      'Cinematic interfaces, interactive Three.js visuals, and conversion-focused design systems that make your brand unforgettable.',
    to: '/services',
    cta: 'Explore Services',
  },
];

const growthBars = [
  { label: 'Q1', height: '38%' },
  { label: 'Q2', height: '54%' },
  { label: 'Q3', height: '72%' },
  { label: 'Q4', height: '94%' },
];

const Hero = () => {
  return (
    <div className="relative w-full overflow-x-clip">
      {/* Hero Banner */}
      <section id="home" className="relative min-h-screen w-full overflow-hidden flex items-center justify-center">
        {/* 3D Background Layer */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <Canvas camera={{ position: [0, 0, 5], fov: 45 }} dpr={[1, 1.5]}>
            <Suspense fallback={null}>
              <ambientLight intensity={0.6} />
              <pointLight position={[10, 10, 10]} intensity={1} color="#4299e1" />
              <pointLight position={[-10, -10, -10]} intensity={1} color="#ed64a6" />

              <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
                <LiquidOrb />
              </Float>
            </Suspense>
          </Canvas>
        </div>

        {/* Overlay Gradient for Text Readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-dark/95 via-dark/45 to-transparent pointer-events-none z-10 w-full h-full"></div>

        {/* Content Layer */}
        <div className="relative z-20 w-full max-w-7xl mx-auto px-4 md:px-6 text-center pt-20 md:pt-0">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="mb-8 inline-block"
          >
            <span className="px-4 py-1.5 rounded-full border border-white/10 bg-white/5 text-xs md:text-sm font-medium text-cyan-400 backdrop-blur-md">
              Nexavanta Tech Solutions • Coimbatore
            </span>
          </motion.div>

          <h1 className="mb-8 drop-shadow-2xl">
            <span className="flex flex-wrap justify-center gap-x-4">
              <TextReveal
                as="span"
                text="Crafting"
                className="text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-bold font-heading text-white tracking-tight"
                delay={0.1}
              />
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 1 }}
                className="text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-bold font-heading tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 animate-gradient"
              >
                Digital
              </motion.span>
            </span>

            <span className="relative inline-block mt-2">
              <TextReveal
                as="span"
                text="Experiences"
                className="text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-bold font-heading text-white tracking-tight"
                delay={1.2}
              />
              <motion.span
                className="absolute -bottom-2 left-1/2 md:left-0 w-24 md:w-full h-1 bg-gradient-to-r from-cyan-400 to-purple-600 rounded-full transform -translate-x-1/2 md:translate-x-0"
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ delay: 2, duration: 1 }}
              ></motion.span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-base md:text-xl text-gray-300 max-w-xl md:max-w-2xl mx-auto mb-10 md:mb-12 leading-relaxed px-4"
          >
            At Nexavanta Tech Solutions, we architect immersive web solutions, scalable SaaS products, and
            performance digital marketing campaigns that drive real business revenue.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-4 md:gap-5 justify-center items-center w-full max-w-md mx-auto sm:max-w-none"
          >
            <Link
              to="/contact"
              className="group relative w-full sm:w-auto px-8 py-4 bg-white/10 text-white rounded-full font-bold overflow-hidden transition-all hover:scale-105 hover:shadow-[0_0_20px_rgba(66,153,225,0.5)] border border-white/10 backdrop-blur-md text-center"
            >
              <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-cyan-500 to-blue-600 opacity-20 group-hover:opacity-40 transition-opacity"></span>
              <span className="relative flex items-center justify-center gap-2">
                Start a Project <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>

            <Link
              to="/projects"
              className="w-full sm:w-auto px-8 py-4 rounded-full font-semibold text-gray-200 hover:text-white border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] backdrop-blur-md transition-all text-center"
            >
              Explore Recent Projects
            </Link>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.a
          href="#impact"
          aria-label="Scroll to highlights"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, y: [0, 10, 0] }}
          transition={{ delay: 2, duration: 2, repeat: Infinity }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 text-gray-400 hover:text-white z-20 cursor-pointer hidden md:block transition-colors"
        >
          <ChevronDown size={32} />
        </motion.a>
      </section>

      {/* Metrics Strip */}
      <section id="impact" className="relative z-20 py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {metrics.map((metric, idx) => (
              <motion.div
                key={metric.label}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.08 }}
                className="rounded-2xl bg-slate-900/80 border border-white/10 p-6 hover:border-primary/40 transition-colors"
              >
                <div
                  className={`text-3xl md:text-4xl font-bold font-heading bg-gradient-to-r ${metric.accent} bg-clip-text text-transparent mb-2`}
                >
                  {metric.value}
                </div>
                <div className="text-white font-semibold text-base mb-1">{metric.label}</div>
                <div className="text-gray-400 text-sm">{metric.sublabel}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Real Estate Digital Marketing Case Study */}
      <section className="relative z-20 py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            className="relative rounded-3xl bg-gradient-to-br from-slate-900/95 via-slate-900/90 to-primary/15 border border-white/10 p-8 md:p-12 overflow-hidden"
          >
            <div className="absolute -top-24 -right-24 w-72 h-72 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-purple-500/15 rounded-full blur-3xl pointer-events-none"></div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-semibold mb-5">
                  <TrendingUp size={14} />
                  Proven Digital Marketing Impact
                </span>

                <h2 className="text-3xl md:text-5xl font-bold font-heading text-white leading-tight mb-5">
                  Generated <span className="text-gradient">₹1 Crore+ Revenue</span> for Our Real Estate Client
                </h2>

                <p className="text-gray-300 text-base md:text-lg leading-relaxed mb-6">
                  We don&apos;t just build websites — we engineer measurable growth. Through hyper-targeted
                  Meta &amp; Google Ads, dedicated property landing pages, and automated lead-to-site-visit
                  funnels, we helped our real estate partner cross ₹1 Crore+ in closed property sales.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
                  {[
                    'High-Intent Ad Funnels',
                    'Landing Page Optimization',
                    'WhatsApp & CRM Automation',
                  ].map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2 rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-2.5 text-sm text-gray-200"
                    >
                      <CheckCircle2 size={16} className="text-cyan-400 shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-4">
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 px-7 py-3.5 bg-gradient-to-r from-primary to-secondary rounded-full text-white font-semibold shadow-lg shadow-primary/25 hover:shadow-primary/50 hover:scale-105 transition-all"
                  >
                    <span>Scale Your Business</span>
                    <ArrowRight size={18} />
                  </Link>
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-white font-semibold transition-all"
                  >
                    <span>Our Services</span>
                  </Link>
                </div>
              </div>

              {/* Visual Growth Card */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl bg-dark/70 border border-white/10 p-6 shadow-2xl">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
                        <Building2 size={20} />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white">Real Estate Growth</div>
                        <div className="text-xs text-gray-400">Digital Marketing Funnel</div>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
                      ₹1 Cr+ Closed
                    </span>
                  </div>

                  {/* Animated Bar Chart */}
                  <div className="rounded-xl bg-white/[0.03] border border-white/5 p-5 mb-5">
                    <div className="flex items-center justify-between text-xs text-gray-400 mb-4">
                      <span className="flex items-center gap-1.5">
                        <BarChart3 size={14} className="text-cyan-400" />
                        Quarterly Revenue Trajectory
                      </span>
                      <span className="text-cyan-300 font-medium">ROI Driven</span>
                    </div>
                    <div className="grid grid-cols-4 gap-3 items-end h-36 pt-4">
                      {growthBars.map((bar, idx) => (
                        <div key={bar.label} className="flex flex-col items-center h-full justify-end gap-2">
                          <motion.div
                            initial={{ height: 0 }}
                            whileInView={{ height: bar.height }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.7, delay: 0.15 + idx * 0.1 }}
                            className="w-full rounded-t-lg bg-gradient-to-t from-blue-600 via-cyan-400 to-purple-400 shadow-[0_0_20px_rgba(34,211,238,0.25)]"
                          />
                          <span className="text-xs text-gray-400 font-medium">{bar.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3.5">
                      <div className="text-xs text-gray-400 mb-1">Channels</div>
                      <div className="text-sm font-semibold text-white">Meta &amp; Google Ads</div>
                    </div>
                    <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3.5">
                      <div className="text-xs text-gray-400 mb-1">Outcome</div>
                      <div className="text-sm font-semibold text-cyan-300">Site Visits &amp; Sales</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section className="relative z-20 py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-5xl font-bold font-heading mb-4">
              What We <span className="text-gradient">Deliver</span>
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              End-to-end digital solutions combining engineering, product design, and performance marketing.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {capabilities.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: idx * 0.08 }}
                  className="group rounded-2xl bg-slate-900/80 border border-white/10 p-7 hover:border-primary/40 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-primary/15 border border-primary/30 text-primary flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                      <Icon size={22} />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2.5 group-hover:text-gradient transition-all">
                      {item.title}
                    </h3>
                    <p className="text-gray-400 text-sm leading-relaxed mb-6">{item.description}</p>
                  </div>

                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-primary group-hover:text-accent transition-colors"
                  >
                    <span>{item.cta}</span>
                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="relative z-20 pt-4 pb-24 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            className="rounded-3xl bg-gradient-to-r from-primary/20 via-slate-900/90 to-secondary/20 border border-white/10 p-8 md:p-12 text-center"
          >
            <h2 className="text-3xl md:text-4xl font-bold font-heading text-white mb-4">
              Ready to build your next growth engine?
            </h2>
            <p className="text-gray-300 max-w-2xl mx-auto mb-8">
              Whether you need a high-converting website, custom software, or digital marketing that drives real revenue, let&apos;s talk.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-primary to-secondary rounded-full text-white font-bold shadow-lg shadow-primary/25 hover:shadow-primary/50 hover:scale-105 transition-all"
              >
                <span>Start Your Project</span>
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/enamalio"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-white font-semibold transition-all"
              >
                <span>Watch Enamalio Demo</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Hero;
