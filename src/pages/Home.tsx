import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, ShieldCheck, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { apiService } from '../services/apiService';
import { Service } from '../types';

export default function Home() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiService.getServices().then(setServices).finally(() => setLoading(false));
  }, []);

  return (
    <div className="pt-20">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center bg-[#FDFCFB]">
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img 
            src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80&w=2000" 
            alt="Clinic Interior" 
            className="w-full h-full object-cover opacity-10"
            referrerPolicy="no-referrer"
          />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-24">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <div className="inline-flex items-center space-x-2 bg-teal-50 border border-teal-100 px-4 py-2 rounded-full mb-8">
                <Star className="w-4 h-4 text-teal-600 fill-teal-600" />
                <span className="text-sm font-medium text-teal-700">Premium Patient Care Selection</span>
              </div>
              <h1 className="text-6xl font-semibold text-gray-900 leading-[1.1] mb-8 tracking-tight">
                Modern Dentistry <br /> 
                <span className="text-teal-600">Redefined for Calm.</span>
              </h1>
              <p className="text-xl text-gray-600 mb-10 leading-relaxed font-light">
                Experience a refined approach to dental wellness. We combine clinical 
                excellence with a peaceful environment tailored to your comfort.
              </p>
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6">
                <Link
                  to="/booking"
                  className="bg-teal-600 text-white px-10 py-5 rounded-full text-lg font-medium hover:bg-teal-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center group"
                >
                  Schedule Your Visit
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <div className="flex -space-x-4 items-center">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-12 h-12 rounded-full border-4 border-white overflow-hidden bg-gray-200">
                      <img src={`https://i.pravatar.cc/100?img=${i+10}`} alt="Patient" referrerPolicy="no-referrer" />
                    </div>
                  ))}
                  <div className="pl-6 text-sm text-gray-500">
                    <span className="font-semibold text-gray-900">2,000+</span> Happy Patients
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Trust Marks */}
      <section className="bg-white py-12 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 grayscale opacity-50">
            <div className="flex justify-center items-center font-bold text-xl">HEALTH-TEC</div>
            <div className="flex justify-center items-center font-bold text-xl">DENTAL-PRO</div>
            <div className="flex justify-center items-center font-bold text-xl">ORAL-CARE</div>
            <div className="flex justify-center items-center font-bold text-xl">SMART-DENT</div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-sm font-semibold text-teal-600 uppercase tracking-widest mb-4">Our Specialities</h2>
            <p className="text-4xl font-semibold text-gray-900 tracking-tight">
              Comprehensive care designed <br /> around your wellness.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {loading ? (
              [1, 2, 3].map((n) => (
                <div key={n} className="h-[500px] bg-gray-50 animate-pulse rounded-3xl" />
              ))
            ) : (
              services.map((service, index) => (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="group bg-white rounded-[2.5rem] p-8 border border-gray-100 hover:border-teal-100 transition-all duration-500 hover:shadow-2xl hover:shadow-teal-900/5 relative overflow-hidden"
                >
                  <div className="h-48 mb-8 rounded-2xl overflow-hidden bg-gray-50">
                    <img 
                      src={
                        index === 0 ? "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&q=80&w=800" :
                        index === 1 ? "https://images.unsplash.com/photo-1606811841660-1b51e9ed2701?auto=format&fit=crop&q=80&w=800" :
                        "https://images.unsplash.com/photo-1445527815219-ecbfec67492e?auto=format&fit=crop&q=80&w=800"
                      } 
                    alt={service.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                    referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="relative z-10">
                    <h3 className="text-2xl font-semibold text-gray-900 mb-4">{service.name}</h3>
                    <p className="text-gray-500 leading-relaxed mb-8 flex-grow">
                      {service.description}
                    </p>
                    <div className="flex items-center justify-between pt-8 border-t border-gray-50">
                      <div>
                        <span className="text-sm text-gray-400 block mb-1">Duration</span>
                        <span className="font-medium text-gray-700">{service.duration_minutes} min</span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm text-gray-400 block mb-1">Starting from</span>
                        <span className="text-xl font-semibold text-teal-600">${service.price}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
          
          <div className="mt-16 text-center">
            <Link 
              to="/booking" 
              className="inline-flex items-center text-teal-600 font-semibold hover:text-teal-700 group"
            >
              Learn more about all services
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* About / Values Section */}
      <section id="about" className="py-32 bg-[#F9FAFB] overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
            <div className="relative">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="aspect-square rounded-[3rem] overflow-hidden relative z-10 shadow-2xl"
              >
                <img 
                  src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=1000" 
                  alt="Doctor" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </motion.div>
              <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-teal-600/5 rounded-full blur-3xl z-0" />
              <div className="absolute -top-10 -left-10 w-64 h-64 bg-teal-100/30 rounded-full blur-2xl z-0" />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-teal-600 uppercase tracking-widest mb-6">Unrivaled Excellence</h2>
              <h3 className="text-5xl font-semibold text-gray-900 leading-tight mb-8 tracking-tight">
                Where clinical skill meets <br /> patient comfort.
              </h3>
              <p className="text-lg text-gray-600 leading-relaxed mb-10 font-light">
                We believe that dental visits shouldn't be stressful. Our clinic was designed 
                from the ground up to provide a sanctuary where you can receive the 
                highest standard of oral healthcare in a serene environment.
              </p>
              
              <div className="space-y-6">
                {[
                  { title: "Advanced Technology", desc: "Digital diagnostics for precision care." },
                  { title: "Comfort Protocols", desc: "Calm environments designed for your peace of mind." },
                  { title: "Personalized Plans", desc: "Every treatment uniquely tailored to your needs." }
                ].map((item, idx) => (
                  <div key={idx} className="flex space-x-4">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-teal-50 border border-teal-100 flex items-center justify-center mt-1">
                      <CheckCircle2 className="w-4 h-4 text-teal-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{item.title}</h4>
                      <p className="text-sm text-gray-500">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-teal-900 rounded-[4rem] px-8 py-24 text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 left-0 w-96 h-96 bg-teal-400 rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2" />
              <div className="absolute bottom-0 right-0 w-96 h-96 bg-teal-500 rounded-full blur-[120px] translate-x-1/2 translate-y-1/2" />
            </div>
            
            <div className="relative z-10 max-w-3xl mx-auto">
              <h2 className="text-5xl font-semibold text-white mb-8 tracking-tight">Ready for a better experience?</h2>
              <p className="text-teal-100/70 text-lg mb-12 font-light">
                Secure your consultation today and discover why patients trust Lumident 
                for their complete smile wellness.
              </p>
              <Link
                to="/booking"
                className="bg-white text-teal-900 px-12 py-5 rounded-full text-lg font-semibold hover:bg-teal-50 transition-all shadow-xl inline-flex items-center group"
              >
                Book Your Consultation
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              
              <div className="mt-12 flex items-center justify-center space-x-8 text-teal-200/50">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-5 h-5" />
                  <span className="text-sm">Secure Booking</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="text-sm">Instant Confirmation</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
