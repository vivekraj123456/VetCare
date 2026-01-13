
import React, { useState } from 'react';
import ChatWidget from './components/ChatWidget';
import { dbService } from './services/dbService';

const App: React.FC = () => {
  const [showAdmin, setShowAdmin] = useState(false);
  const appointments = dbService.getAppointments();

  const handleBookNow = () => {
    // Dispatch custom event to trigger chatbot's booking flow
    window.dispatchEvent(new CustomEvent('trigger-vet-booking'));
  };

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 80; // height of the fixed navbar
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  const handleDirections = () => {
    window.open('https://www.google.com/maps/dir/?api=1&destination=Veterinary+Clinic', '_blank');
  };

  return (
    <div className="min-h-screen bg-white selection:bg-indigo-100 selection:text-indigo-900">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass-nav border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <i className="fas fa-paw"></i>
            </div>
            <span className="text-xl font-extrabold text-slate-900 tracking-tight hidden sm:inline">HappyTails</span>
          </div>
          
          <div className="flex items-center gap-4 md:gap-8">
            <div className="hidden lg:flex items-center gap-8 text-sm font-bold text-slate-600">
              <button onClick={() => scrollToSection('services')} className="hover:text-indigo-600 transition-colors">Services</button>
              <button onClick={() => scrollToSection('team')} className="hover:text-indigo-600 transition-colors">Our Doctors</button>
              <button onClick={() => scrollToSection('location')} className="hover:text-indigo-600 transition-colors">Location</button>
              <button 
                onClick={() => setShowAdmin(!showAdmin)}
                className="hover:text-indigo-600 transition-colors uppercase text-[10px] tracking-widest text-slate-400 font-black"
              >
                {showAdmin ? 'Close Admin' : 'Admin Panel'}
              </button>
            </div>
            <button 
              onClick={handleBookNow}
              className="px-6 py-3 bg-indigo-600 text-white rounded-full text-sm font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 hover:-translate-y-0.5 active:scale-95"
            >
              Book Now
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-indigo-50/50 -skew-x-12 translate-x-1/2 z-0 hidden lg:block"></div>
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center relative z-10">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-full text-xs font-black tracking-widest">
              <i className="fas fa-certificate"></i> TOP RATED VETERINARY CLINIC 2025
            </div>
            <h1 className="text-5xl sm:text-7xl font-extrabold text-slate-900 leading-[1.05] tracking-tight">
              Giving your pets the <span className="text-indigo-600">best care</span> possible.
            </h1>
            <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-xl">
              From routine checkups to specialized surgery, our team combines expertise and empathy to keep your furry family members healthy and happy.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button onClick={handleBookNow} className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-200 flex items-center justify-center gap-3 active:scale-95">
                <i className="fas fa-calendar-check"></i> Schedule Visit
              </button>
              <button onClick={() => scrollToSection('services')} className="px-8 py-4 bg-white text-slate-900 border-2 border-slate-100 rounded-2xl font-bold hover:bg-slate-50 transition-all text-center">
                Our Services
              </button>
            </div>
          </div>
          <div className="relative mt-8 lg:mt-0">
            <div className="absolute -inset-4 bg-indigo-100/50 rounded-[40px] -rotate-2 z-0"></div>
            <img 
              src="https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?q=80&w=1200&auto=format&fit=crop" 
              alt="Professional Veterinary Care" 
              className="relative rounded-[32px] shadow-2xl z-10 w-full aspect-square object-cover"
            />
            <div className="absolute -bottom-6 -right-6 bg-white p-6 rounded-3xl shadow-xl z-20 border border-slate-100 flex items-center gap-4 animate-bounce-slow">
              <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center text-green-600">
                <i className="fas fa-heart text-2xl"></i>
              </div>
              <div>
                <p className="font-black text-slate-900 text-lg leading-none">20k+</p>
                <p className="text-xs text-slate-500 font-bold">Happy Pets Treated</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-6">Expert Pet Services</h2>
            <p className="text-lg text-slate-600">Comprehensive care for every stage of your pet's life, delivered with cutting-edge technology and a gentle touch.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[
              { title: 'Emergency Care', icon: 'fa-truck-medical', desc: 'Rapid response medical care for life-threatening situations during business hours.' },
              { title: 'Diagnostic Tests', icon: 'fa-microscope', desc: 'In-house laboratory, digital X-rays, and ultrasound for accurate diagnosis.' },
              { title: 'Surgical Center', icon: 'fa-hand-holding-medical', desc: 'Safe anesthesia and advanced surgical techniques for various procedures.' },
              { title: 'Vaccinations', icon: 'fa-shield-dog', desc: 'Personalized immunization plans to protect your pets from harmful diseases.' },
              { title: 'Pet Dentistry', icon: 'fa-tooth', desc: 'Professional cleaning and dental surgery to ensure optimal oral hygiene.' },
              { title: 'Pet Wellness', icon: 'fa-notes-medical', desc: 'Preventative medicine to catch health issues before they become serious.' }
            ].map((s, idx) => (
              <div key={idx} className="bg-white p-8 rounded-[32px] border border-slate-100 hover:shadow-2xl transition-all group cursor-default">
                <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-all transform group-hover:rotate-6">
                  <i className={`fas ${s.icon} text-2xl`}></i>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{s.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section id="team" className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row justify-between items-end mb-16 gap-6">
            <div className="max-w-xl">
              <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">Meet our specialized <span className="text-indigo-600">Doctors</span>.</h2>
              <p className="text-lg text-slate-600 font-medium">Over 50 years of combined experience in high-end veterinary medicine.</p>
            </div>
            <button onClick={handleBookNow} className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors active:scale-95">
              Book with a Specialist
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { name: 'Dr. Sarah Miller', role: 'Chief Veterinarian', img: 'https://images.unsplash.com/photo-1551601651-2a8555f1a136?q=80&w=400&auto=format&fit=crop' },
              { name: 'Dr. James Wilson', role: 'Senior Surgeon', img: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=400&auto=format&fit=crop' },
              { name: 'Dr. Sophia Patel', role: 'Exotic Pets', img: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?q=80&w=400&auto=format&fit=crop' },
              { name: 'Dr. Marcus Chen', role: 'Internal Medicine', img: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=400&auto=format&fit=crop' }
            ].map((doc, idx) => (
              <div key={idx} className="space-y-4 group">
                <div className="relative overflow-hidden rounded-[40px] aspect-[4/5] shadow-lg">
                  <img src={doc.img} alt={doc.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
                <div className="text-center">
                  <h4 className="text-lg font-extrabold text-slate-900">{doc.name}</h4>
                  <p className="text-sm font-bold text-indigo-600 uppercase tracking-widest">{doc.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Admin Panel */}
      {showAdmin && (
        <section className="py-24 px-6 bg-slate-900 text-white">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-12">
              <h2 className="text-3xl font-black italic">CLINIC DASHBOARD</h2>
              <button 
                onClick={() => { if(confirm('Are you sure you want to clear all data?')) { localStorage.clear(); window.location.reload(); } }}
                className="text-xs bg-red-600/20 text-red-400 px-4 py-2 rounded-lg font-bold border border-red-600/30 hover:bg-red-600 hover:text-white transition-all"
              >
                WIPE ALL DATA
              </button>
            </div>
            {appointments.length > 0 ? (
              <div className="grid gap-4">
                {appointments.map((app, idx) => (
                  <div key={idx} className="bg-slate-800 p-6 rounded-3xl border border-slate-700 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex gap-6 items-center w-full">
                      <div className="w-14 h-14 bg-indigo-500/20 rounded-2xl flex items-center justify-center text-indigo-400 font-black text-xl">
                        {app.petName[0]}
                      </div>
                      <div>
                        <p className="text-slate-400 text-xs font-bold uppercase">Pet / Owner</p>
                        <h4 className="text-lg font-bold text-white">{app.petName} <span className="text-slate-500 font-normal">({app.ownerName})</span></h4>
                      </div>
                    </div>
                    <div className="w-full">
                      <p className="text-slate-400 text-xs font-bold uppercase">Date & Time</p>
                      <h4 className="text-white font-medium">{app.dateTime}</h4>
                    </div>
                    <div className="w-full text-right">
                      <p className="text-slate-400 text-xs font-bold uppercase">Contact</p>
                      <h4 className="text-indigo-400 font-mono">{app.phoneNumber}</h4>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-slate-800 rounded-3xl border-2 border-dashed border-slate-700">
                <i className="fas fa-calendar-xmark text-4xl text-slate-600 mb-4"></i>
                <p className="text-slate-500 font-bold uppercase tracking-widest">No appointments booked yet</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Location Section */}
      <section id="location" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12">
          <div className="bg-white p-10 rounded-[40px] shadow-sm border border-slate-100 flex flex-col justify-between">
            <div>
              <h2 className="text-4xl font-extrabold text-slate-900 mb-6">Visit Our Clinic</h2>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 shrink-0">
                    <i className="fas fa-map-pin"></i>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">Address</h4>
                    <p className="text-slate-500">123 Bark Avenue, Pet City, PC 90210</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 shrink-0">
                    <i className="fas fa-clock"></i>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">Working Hours</h4>
                    <p className="text-slate-500">Mon - Sat: 8 AM - 6 PM</p>
                    <p className="text-slate-500">Sun: Closed for Emergency Only</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 shrink-0">
                    <i className="fas fa-phone"></i>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">Contact</h4>
                    <p className="text-slate-500">(555) 123-PAWS</p>
                    <p className="text-slate-500">care@happytails.vet</p>
                  </div>
                </div>
              </div>
            </div>
            <button onClick={handleDirections} className="mt-10 px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-95">
              Get Directions
            </button>
          </div>
          <div className="rounded-[40px] overflow-hidden bg-slate-200 relative h-[500px] lg:h-auto shadow-inner border border-slate-100">
             <iframe 
               title="Clinic Location"
               width="100%" 
               height="100%" 
               style={{ border: 0 }} 
               loading="lazy" 
               allowFullScreen 
               referrerPolicy="no-referrer-when-downgrade"
               src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3153.835434509312!2d-122.4194155!3d37.7749295!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8085809c6c8f4451%3A0x421f619c839448ec!2sSan+Francisco%2C+CA!5e0!3m2!1sen!2sus!4v1565311800000!5m2!1sen!2sus"
             ></iframe>
             <div className="absolute top-4 right-4 z-10">
                <div className="bg-white p-3 rounded-2xl shadow-lg border border-slate-100 flex items-center gap-2">
                   <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                      <i className="fas fa-paw"></i>
                   </div>
                   <span className="text-xs font-bold text-slate-900 pr-2">Clinic Location</span>
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 pt-20 pb-10">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex justify-center mb-8">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white">
               <i className="fas fa-paw text-xl"></i>
            </div>
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-4">Happy Tails Wellness</h2>
          <p className="text-slate-400 text-sm max-w-sm mx-auto mb-10 leading-relaxed font-medium">
            Professional veterinary care for pets who deserve the very best. Join our family today.
          </p>
          <div className="flex justify-center gap-6 mb-12">
            {[
              { icon: 'facebook', url: 'https://facebook.com' },
              { icon: 'instagram', url: 'https://instagram.com' },
              { icon: 'twitter', url: 'https://twitter.com' },
              { icon: 'youtube', url: 'https://youtube.com' }
            ].map(s => (
              <a key={s.icon} href={s.url} target="_blank" rel="noopener noreferrer" className="text-slate-300 hover:text-indigo-600 transition-colors text-xl">
                <i className={`fab fa-${s.icon}`}></i>
              </a>
            ))}
          </div>
          <div className="text-[10px] text-slate-300 font-bold uppercase tracking-[0.2em] border-t border-slate-50 pt-10">
            &copy; 2025 HappyTails Pet Clinic & Wellness Center.
          </div>
        </div>
      </footer>

      {/* SDK Component */}
      <ChatWidget />
    </div>
  );
};

export default App;
