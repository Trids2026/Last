import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Monitor, Wrench, Briefcase, ArrowRight, CheckCircle } from 'lucide-react';

const trainingAreas = [
  {
    id: "tech",
    title: "Tech Skills",
    icon: Monitor,
    color: "blue",
    image: "https://images.unsplash.com/photo-1652702954883-622efc786f70?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDN8MHwxfHNlYXJjaHwzfHxhZnJpY2FuJTIweW91dGglMjB0ZWNofGVufDB8fHx8MTc3NDM4OTMzM3ww&ixlib=rb-4.1.0&q=85",
    description: "Master digital skills for the modern economy",
    skills: [
      {
        name: "Graphics Design",
        details: "Adobe Photoshop, Illustrator, CorelDRAW, brand identity design, print and digital media"
      },
      {
        name: "UI/UX Design",
        details: "Figma, user research, wireframing, prototyping, design systems, usability testing"
      }
    ],
    outcomes: [
      "Create professional designs for clients",
      "Build a strong portfolio",
      "Freelance or work in creative agencies",
      "Start your own design business"
    ]
  },
  {
    id: "vocational",
    title: "Vocational Skills",
    icon: Wrench,
    color: "amber",
    image: "https://images.pexels.com/photos/16850257/pexels-photo-16850257.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    description: "Hands-on practical skills for high-demand trades",
    skills: [
      {
        name: "Welding & Fabrication",
        details: "Arc welding, MIG/TIG welding, metal fabrication, safety protocols, equipment maintenance"
      },
      {
        name: "Carpentry",
        details: "Furniture making, woodworking, finishing techniques, tool handling, project estimation"
      },
      {
        name: "Tiling & POP",
        details: "Floor and wall tiling, POP ceiling installation, decorative finishes, surface preparation"
      },
      {
        name: "Aluminum Fabrication",
        details: "Window and door installation, curtain walls, partitioning, measurement and fitting"
      }
    ],
    outcomes: [
      "Work on construction projects",
      "Start your own workshop",
      "Gain industry certification",
      "Access to equipment financing"
    ]
  },
  {
    id: "entrepreneurship",
    title: "Entrepreneurship",
    icon: Briefcase,
    color: "red",
    image: "https://images.unsplash.com/photo-1758611972971-1c8b9c6d7822?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMzN8MHwxfHNlYXJjaHwyfHxhZnJpY2FuJTIwZW50cmVwcmVuZXVyJTIwbW9kZXJufGVufDB8fHx8MTc3NDM4OTM0M3ww&ixlib=rb-4.1.0&q=85",
    description: "Build business acumen and startup skills",
    skills: [
      {
        name: "Business Development",
        details: "Business planning, market research, competitive analysis, value proposition design"
      },
      {
        name: "Financial Literacy",
        details: "Bookkeeping, budgeting, cash flow management, pricing strategies, funding options"
      },
      {
        name: "Marketing & Sales",
        details: "Digital marketing, social media, customer acquisition, sales techniques, branding"
      },
      {
        name: "Leadership & Management",
        details: "Team building, communication, problem-solving, time management, decision making"
      }
    ],
    outcomes: [
      "Launch your own business",
      "Access startup funding",
      "Join entrepreneur networks",
      "Mentorship opportunities"
    ]
  }
];

const getColorClasses = (color) => {
  const colors = {
    blue: {
      bg: "bg-blue-600",
      bgLight: "bg-blue-100",
      text: "text-blue-600",
      border: "border-blue-200"
    },
    amber: {
      bg: "bg-amber-500",
      bgLight: "bg-amber-100",
      text: "text-amber-600",
      border: "border-amber-200"
    },
    red: {
      bg: "bg-red-500",
      bgLight: "bg-red-100",
      text: "text-red-600",
      border: "border-red-200"
    }
  };
  return colors[color];
};

export default function TrainingPage() {
  return (
    <div className="min-h-screen pt-20" data-testid="training-page">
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
              Training Areas
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight mb-6">
              Skills That Matter
            </h1>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto leading-relaxed">
              Choose from our comprehensive range of training programs designed 
              to equip you with in-demand skills for today's job market.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Training Areas */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-32">
            {trainingAreas.map((area, index) => {
              const colors = getColorClasses(area.color);
              const isEven = index % 2 === 0;
              
              return (
                <motion.div
                  key={area.id}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                  className={`grid lg:grid-cols-2 gap-16 items-center ${
                    isEven ? '' : 'lg:grid-flow-dense'
                  }`}
                  data-testid={`training-area-${area.id}`}
                >
                  {/* Image */}
                  <div className={isEven ? '' : 'lg:col-start-2'}>
                    <div className="relative">
                      <div className={`absolute -inset-4 ${colors.bg} rounded-3xl blur-2xl opacity-20`} />
                      <img
                        src={area.image}
                        alt={area.title}
                        className="relative rounded-3xl shadow-xl w-full h-96 object-cover"
                      />
                      <div className={`absolute -bottom-6 ${isEven ? '-right-6' : '-left-6'} ${colors.bg} rounded-2xl p-4 shadow-xl`}>
                        <area.icon className="w-8 h-8 text-white" />
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className={isEven ? '' : 'lg:col-start-1'}>
                    <div className={`inline-flex items-center gap-2 px-4 py-2 ${colors.bgLight} rounded-full mb-6`}>
                      <area.icon className={`w-5 h-5 ${colors.text}`} />
                      <span className={`font-semibold ${colors.text}`}>{area.title}</span>
                    </div>
                    
                    <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-4">
                      {area.description}
                    </h2>

                    {/* Skills */}
                    <div className="space-y-4 mb-8">
                      {area.skills.map((skill, i) => (
                        <div 
                          key={i} 
                          className={`p-4 rounded-xl border ${colors.border} bg-white`}
                        >
                          <h4 className="font-semibold text-slate-900 mb-1">{skill.name}</h4>
                          <p className="text-sm text-slate-600">{skill.details}</p>
                        </div>
                      ))}
                    </div>

                    {/* Outcomes */}
                    <div className="mb-8">
                      <h4 className="font-semibold text-slate-900 mb-4">What You'll Achieve:</h4>
                      <ul className="grid grid-cols-2 gap-3">
                        {area.outcomes.map((outcome, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <CheckCircle className={`w-5 h-5 ${colors.text} flex-shrink-0`} />
                            <span className="text-sm text-slate-600">{outcome}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      to="/apply"
                      className={`inline-flex items-center gap-2 px-6 py-3 ${colors.bg} text-white font-semibold rounded-full hover:opacity-90 transition-all duration-300 hover:shadow-lg`}
                      data-testid={`apply-${area.id}-btn`}
                    >
                      Apply for {area.title}
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-amber-500 to-amber-600 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-red-500/20 rounded-full blur-3xl" />
        </div>
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-6">
              Not Sure Which Program to Choose?
            </h2>
            <p className="text-amber-100 text-lg mb-8 max-w-2xl mx-auto">
              Our team is here to help you identify the best training path based on 
              your interests, background, and career goals.
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-amber-600 font-semibold rounded-full hover:bg-slate-100 transition-all duration-300 hover:shadow-lg"
              data-testid="training-contact-btn"
            >
              Get Career Guidance
              <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
