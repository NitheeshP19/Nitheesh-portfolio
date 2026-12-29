import React from 'react';
import { motion } from 'framer-motion';
import { Github, Globe, Linkedin } from 'lucide-react';
import SEO from './SEO';

const teamStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  mainEntity: {
    '@type': 'Person',
    name: 'Nitheesh P',
    alternateName: ['Nitheesh', 'NitheeshP19'],
    jobTitle: 'Founder & Full-Stack Developer',
    worksFor: {
      '@type': 'Organization',
      name: 'Nexavanta Tech Solutions',
      url: 'https://nexavanta.me/',
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Coimbatore',
      addressRegion: 'Tamil Nadu',
      addressCountry: 'IN',
    },
    sameAs: [
      'https://github.com/NitheeshP19',
      'https://www.linkedin.com/in/nitheesh-p-85ab85370/',
    ],
  },
};

const founders = [
  {
    name: 'Nitheesh P',
    initials: 'NP',
    role: 'Founder',
    github: 'https://github.com/NitheeshP19',
    linkedin: 'https://www.linkedin.com/in/nitheesh-p-85ab85370/',
  },
  {
    name: 'Nagarajan M',
    initials: 'NM',
    role: 'Co-Founder',
    github: 'https://github.com/Nagarajan-Marisamy',
    linkedin: 'https://linkedin.com/in/naga-rajan-m',
    website: 'https://nagarajan.nexavanta.me/',
  },
];

const Team = () => (
  <section id="team" className="pt-28 pb-20 min-h-[calc(100vh-80px)] relative overflow-hidden">
    <SEO
      title="Nitheesh P & Nagarajan M — Founders | Nexavanta Tech Solutions"
      description="Meet Nitheesh P (Founder) and Nagarajan M (Co-Founder) of Nexavanta Tech Solutions in Coimbatore, building full-stack web applications, Enamalio, and digital growth systems."
      keywords="Nitheesh P, Nitheesh P Coimbatore, Nitheesh P Nexavanta, Nagarajan M, Nexavanta Tech Solutions Founders"
      canonical="https://nexavanta.me/#/team"
      ogImage="https://nexavanta.me/favicon.png"
      structuredData={teamStructuredData}
    />
    <div className="max-w-4xl mx-auto px-6 relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-16"
      >
        <h2 className="text-4xl md:text-5xl font-bold font-heading mb-4">
          Our <span className="text-gradient">Founders</span>
        </h2>
        <p className="text-gray-400">The people behind Nexavanta Tech Solutions.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {founders.map((person) => (
          <motion.div
            key={person.name}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-8 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-md text-center hover:border-primary/30 transition-colors"
          >
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-2xl font-bold">
              {person.initials}
            </div>
            <h3 className="text-xl font-bold font-heading text-white">{person.name}</h3>
            <p className="text-primary font-medium mb-5">{person.role}</p>
            <div className="flex items-center justify-center gap-4">
              <a href={person.github} target="_blank" rel="noopener noreferrer" aria-label={`${person.name} on GitHub`} className="text-gray-400 hover:text-white transition-colors">
                <Github size={20} />
              </a>
              {person.linkedin && (
                <a href={person.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${person.name} on LinkedIn`} className="text-gray-400 hover:text-white transition-colors">
                  <Linkedin size={20} />
                </a>
              )}
              {person.website && (
                <a
                  href={person.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${person.name}'s portfolio website`}
                  title="Portfolio"
                  className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors"
                >
                  <Globe size={20} />
                  <span>Portfolio</span>
                </a>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default Team;
