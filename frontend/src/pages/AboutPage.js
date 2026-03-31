import { motion } from 'framer-motion';
import { Target, Eye, CheckCircle, Users, Lightbulb, Heart } from 'lucide-react';

const objectives = [
  "Provide quality skills training to unemployed youth aged 18-35",
  "Equip participants with both technical and entrepreneurial skills",
  "Bridge the gap between education and employment",
  "Foster innovation and creativity among Nigerian youth",
  "Create sustainable pathways to self-employment",
  "Build partnerships with industry stakeholders",
  "Monitor and evaluate program impact for continuous improvement",
  "Support graduates through mentorship and networking"
];

const values = [
  {
    icon: Heart,
    title: "Empowerment",
    description: "We believe in unlocking the potential within every young person"
  },
  {
    icon: Users,
    title: "Community",
    description: "Building networks and support systems for lasting success"
  },
  {
    icon: Lightbulb,
    title: "Innovation",
    description: "Embracing new approaches to skills development and training"
  }
];

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-20" data-testid="about-page">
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
              About Us
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight mb-6">
              Who We Are
            </h1>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto leading-relaxed">
              Winifred and Sophie Empowerment Initiatives (WINDS) is dedicated to 
              transforming the lives of Nigerian youth through comprehensive skills 
              development programs.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Executive Summary */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-blue-600 font-semibold uppercase tracking-wider text-sm">Executive Summary</span>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-3 tracking-tight mb-6">
                Empowering Youth Through Skills
              </h2>
              <div className="prose prose-lg text-slate-600">
                <p>
                  WINDS was established to address the critical challenge of youth unemployment 
                  in Nigeria. With a focus on practical skills acquisition, we provide comprehensive 
                  training programs that bridge the gap between education and employment.
                </p>
                <p>
                  Our programs target young Nigerians aged 18-35 who are unemployed or underemployed, 
                  equipping them with marketable skills in technology, vocational trades, and 
                  entrepreneurship. Through our holistic approach, we don't just teach skills – 
                  we nurture future leaders and job creators.
                </p>
                <p>
                  Since our inception, we have trained hundreds of young people, with the majority 
                  successfully transitioning into gainful employment or starting their own businesses.
                </p>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="absolute -inset-4 bg-gradient-to-r from-blue-500 to-amber-500 rounded-3xl blur-2xl opacity-20" />
              <img
                src="https://images.unsplash.com/photo-1652702954883-622efc786f70?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDN8MHwxfHNlYXJjaHwzfHxhZnJpY2FuJTIweW91dGglMjB0ZWNofGVufDB8fHx8MTc3NDM4OTMzM3ww&ixlib=rb-4.1.0&q=85"
                alt="Youth training"
                className="relative rounded-3xl shadow-xl w-full object-cover"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-24 bg-slate-50 section-pattern">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12">
            {/* Vision */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-3xl p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100"
              data-testid="vision-card"
            >
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-6">
                <Eye className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-4">Our Vision</h3>
              <p className="text-slate-600 leading-relaxed text-lg">
                To create a Nigeria where every young person has access to quality skills 
                training and the opportunity to build a successful, sustainable livelihood, 
                contributing to national development and economic growth.
              </p>
            </motion.div>

            {/* Mission */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-3xl p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100"
              data-testid="mission-card"
            >
              <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center mb-6">
                <Target className="w-8 h-8 text-amber-600" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-4">Our Mission</h3>
              <p className="text-slate-600 leading-relaxed text-lg">
                To empower unemployed and underemployed Nigerian youth aged 18-35 with 
                practical tech, vocational, and entrepreneurial skills through comprehensive 
                training programs, mentorship, and support systems that lead to sustainable 
                employment and self-reliance.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Objectives */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-blue-600 font-semibold uppercase tracking-wider text-sm">Our Goals</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-3 tracking-tight">
              Strategic Objectives
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {objectives.map((objective, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="flex items-start gap-4 p-6 bg-slate-50 rounded-2xl hover:bg-blue-50 transition-colors"
                data-testid={`objective-${index}`}
              >
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
                <p className="text-slate-700 leading-relaxed">{objective}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-24 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-amber-400 font-semibold uppercase tracking-wider text-sm">What Drives Us</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mt-3 tracking-tight">
              Our Core Values
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-slate-800 rounded-2xl p-8 text-center"
                data-testid={`value-${index}`}
              >
                <div className="w-16 h-16 bg-blue-600/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <value.icon className="w-8 h-8 text-blue-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{value.title}</h3>
                <p className="text-slate-400 leading-relaxed">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
