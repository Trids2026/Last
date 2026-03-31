import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ClipboardList, Search, GraduationCap, Award, Rocket, ArrowRight } from 'lucide-react';

const phases = [
  {
    number: 1,
    title: "Preparatory Phase",
    icon: ClipboardList,
    duration: "2 Weeks",
    color: "bg-blue-600",
    description: "Foundation setting and program orientation",
    activities: [
      "Program announcement and outreach",
      "Application portal opens",
      "Information sessions conducted",
      "Partnership mobilization",
      "Venue and resource preparation"
    ]
  },
  {
    number: 2,
    title: "Selection & Screening",
    icon: Search,
    duration: "2 Weeks",
    color: "bg-amber-500",
    description: "Rigorous candidate evaluation process",
    activities: [
      "Application review and shortlisting",
      "Aptitude and interest assessment",
      "Background verification",
      "Interview sessions",
      "Final selection announcement"
    ]
  },
  {
    number: 3,
    title: "Training Phase",
    icon: GraduationCap,
    duration: "12-16 Weeks",
    color: "bg-green-600",
    description: "Intensive skill development and mentorship",
    activities: [
      "Technical skills training",
      "Practical workshops and projects",
      "Entrepreneurship modules",
      "Soft skills development",
      "Industry mentorship sessions"
    ]
  },
  {
    number: 4,
    title: "External Evaluation",
    icon: Award,
    duration: "2 Weeks",
    color: "bg-purple-600",
    description: "Independent assessment and certification",
    activities: [
      "Skills competency assessment",
      "Project portfolio review",
      "External examiner evaluation",
      "Certification preparation",
      "Feedback and improvement areas"
    ]
  },
  {
    number: 5,
    title: "Settlement & Graduation",
    icon: Rocket,
    duration: "Ongoing",
    color: "bg-red-500",
    description: "Transition to employment or entrepreneurship",
    activities: [
      "Job placement assistance",
      "Startup toolkit provision",
      "Graduation ceremony",
      "Alumni network enrollment",
      "Continuous support and tracking"
    ]
  }
];

export default function ProgramsPage() {
  return (
    <div className="min-h-screen pt-20" data-testid="programs-page">
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 relative overflow-hidden">
        <div className="absolute inset-0 hero-pattern" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <span className="inline-block px-4 py-2 bg-white/10 text-amber-300 rounded-full text-sm font-medium mb-6 tracking-wide uppercase">
              Our Process
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight mb-6">
              Program Phases
            </h1>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto leading-relaxed">
              Our structured approach ensures comprehensive skill development 
              and successful transition to employment or entrepreneurship.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gradient-to-b from-blue-600 via-amber-500 to-red-500 hidden md:block" />
            
            {/* Mobile timeline line */}
            <div className="absolute left-6 top-0 w-1 h-full bg-gradient-to-b from-blue-600 via-amber-500 to-red-500 md:hidden" />

            <div className="space-y-16">
              {phases.map((phase, index) => (
                <motion.div
                  key={phase.number}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className={`relative flex flex-col md:flex-row items-start gap-8 ${
                    index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                  }`}
                  data-testid={`phase-${phase.number}`}
                >
                  {/* Timeline node - Desktop */}
                  <div className="hidden md:flex absolute left-1/2 transform -translate-x-1/2 items-center justify-center">
                    <div className={`w-16 h-16 ${phase.color} rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg z-10`}>
                      {phase.number}
                    </div>
                  </div>

                  {/* Timeline node - Mobile */}
                  <div className="md:hidden absolute left-0 flex items-center justify-center">
                    <div className={`w-12 h-12 ${phase.color} rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg z-10`}>
                      {phase.number}
                    </div>
                  </div>

                  {/* Content Card */}
                  <div className={`md:w-5/12 ml-16 md:ml-0 ${index % 2 === 0 ? 'md:pr-16' : 'md:pl-16'}`}>
                    <div className="bg-white rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-slate-100 hover:shadow-[0_20px_40px_rgb(0,0,0,0.1)] transition-shadow duration-300">
                      <div className="flex items-center gap-4 mb-4">
                        <div className={`w-12 h-12 ${phase.color} rounded-xl flex items-center justify-center`}>
                          <phase.icon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-slate-900">{phase.title}</h3>
                          <span className="text-sm text-slate-500">{phase.duration}</span>
                        </div>
                      </div>
                      
                      <p className="text-slate-600 mb-6">{phase.description}</p>
                      
                      <ul className="space-y-3">
                        {phase.activities.map((activity, i) => (
                          <li key={i} className="flex items-start gap-3">
                            <div className={`w-2 h-2 ${phase.color} rounded-full mt-2 flex-shrink-0`} />
                            <span className="text-slate-600">{activity}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Empty space for alternating layout */}
                  <div className="hidden md:block md:w-5/12" />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-slate-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-6">
              Ready to Begin Your Journey?
            </h2>
            <p className="text-slate-400 text-lg mb-8 max-w-2xl mx-auto">
              Take the first step towards a brighter future. Apply now and join 
              our next cohort of empowered youth.
            </p>
            <Link
              to="/apply"
              className="inline-flex items-center gap-2 px-8 py-4 bg-amber-500 text-white font-semibold rounded-full hover:bg-amber-600 transition-all duration-300 hover:shadow-lg"
              data-testid="programs-apply-btn"
            >
              Apply Now
              <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
