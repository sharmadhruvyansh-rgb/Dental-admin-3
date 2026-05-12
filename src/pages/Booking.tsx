import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { format, addMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isBefore, startOfDay, addDays, getDay } from 'date-fns';
import { Calendar as CalendarIcon, Clock, ChevronLeft, ChevronRight, User, CheckCircle2, ArrowRight, Loader2, Info } from 'lucide-react';
import { apiService } from '../services/apiService';
import { availabilityService } from '../services/availabilityService';
import { Service, TimeSlot } from '../types';
import { cn } from '../lib/utils';

type Step = 'service' | 'date-time' | 'details' | 'success';

export default function Booking() {
  const [step, setStep] = useState<Step>('service');
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);

  // Selection state
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    notes: ''
  });

  // Calendar state
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    apiService.getServices().then(setServices).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selectedDate && selectedService) {
      setSlotsLoading(true);
      availabilityService.getAvailableSlots(selectedDate, selectedService)
        .then(setAvailableSlots)
        .finally(() => setSlotsLoading(false));
    }
  }, [selectedDate, selectedService]);

  const handleBooking = async () => {
    if (!selectedService || !selectedDate || !selectedSlot) return;

    setBookingLoading(true);
    try {
      await apiService.createAppointment({
        full_name: formData.full_name,
        email: formData.email,
        phone: formData.phone,
        service_id: selectedService.id,
        appointment_date: format(selectedDate, 'yyyy-MM-dd'),
        start_time: format(selectedSlot.start, 'HH:mm:ss'),
        end_time: format(selectedSlot.end, 'HH:mm:ss'),
        notes: formData.notes
      });
      setStep('success');
    } catch (error) {
      console.error(error);
      alert('Failed to book appointment. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => {
    if (isBefore(startOfMonth(currentMonth), startOfMonth(new Date()))) return;
    setCurrentMonth(addMonths(currentMonth, -1));
  };

  const daysInMonth = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  });

  const renderStepIndicator = () => {
    const steps = [
      { id: 'service', label: 'Service' },
      { id: 'date-time', label: 'Schedule' },
      { id: 'details', label: 'Details' }
    ];
    
    if (step === 'success') return null;

    return (
      <div className="flex items-center justify-center mb-12 space-x-4">
        {steps.map((s, idx) => {
          const isActive = step === s.id;
          const isDone = steps.findIndex(x => x.id === step) > idx;

          return (
            <div key={s.id} className="flex items-center">
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300",
                isActive ? "bg-teal-600 text-white shadow-lg shadow-teal-900/20 scale-110" : 
                isDone ? "bg-teal-100 text-teal-700" : "bg-gray-100 text-gray-400"
              )}>
                {isDone ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
              </div>
              {idx < steps.length - 1 && (
                <div className={cn(
                  "w-12 h-0.5 mx-2",
                  isDone ? "bg-teal-100" : "bg-gray-100"
                )} />
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen pt-32 pb-24 bg-[#FCFBFA]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {renderStepIndicator()}

        <AnimatePresence mode="wait">
          {step === 'service' && (
            <motion.div
              key="step-service"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/50 p-8 md:p-12 border border-gray-100"
            >
              <div className="mb-10">
                <h1 className="text-3xl font-semibold text-gray-900 mb-2">Select a Service</h1>
                <p className="text-gray-500">Choose the treatment you would like to book.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {loading ? (
                  Array(4).fill(0).map((_, i) => (
                    <div key={i} className="h-32 bg-gray-50 animate-pulse rounded-2xl" />
                  ))
                ) : (
                  services.map((service) => (
                    <button
                      key={service.id}
                      onClick={() => {
                        setSelectedService(service);
                        setStep('date-time');
                      }}
                      className={cn(
                        "text-left p-6 rounded-3xl border-2 transition-all group",
                        selectedService?.id === service.id 
                          ? "border-teal-600 bg-teal-50/30" 
                          : "border-gray-50 hover:border-teal-200 bg-white"
                      )}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold text-lg text-gray-900">{service.name}</h3>
                        <span className="text-teal-600 font-bold">${service.price}</span>
                      </div>
                      <p className="text-sm text-gray-500 mb-4 line-clamp-2">{service.description}</p>
                      <div className="flex items-center text-xs text-gray-400">
                        <Clock className="w-3.5 h-3.5 mr-1.5" />
                        <span>{service.duration_minutes} minutes</span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          )}

          {step === 'date-time' && (
            <motion.div
              key="step-date-time"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
            >
              <div className="bg-white rounded-[2.5rem] shadow-xl p-8 border border-gray-100">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-semibold">{format(currentMonth, 'MMMM yyyy')}</h3>
                  <div className="flex space-x-2">
                    <button onClick={prevMonth} className="p-2 hover:bg-gray-50 rounded-full transition-colors">
                      <ChevronLeft className="w-5 h-5 text-gray-600" />
                    </button>
                    <button onClick={nextMonth} className="p-2 hover:bg-gray-50 rounded-full transition-colors">
                      <ChevronRight className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-2 mb-2">
                  {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                    <div key={d} className="text-center text-xs font-semibold text-gray-400 py-2 uppercase tracking-wider">{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {Array(getDay(startOfMonth(currentMonth))).fill(null).map((_, i) => (
                    <div key={`empty-${i}`} />
                  ))}
                  {daysInMonth.map((day) => {
                    const isSelected = selectedDate && isSameDay(day, selectedDate);
                    const isPast = isBefore(day, startOfDay(new Date()));
                    
                    return (
                      <button
                        key={day.toString()}
                        disabled={isPast}
                        onClick={() => setSelectedDate(day)}
                        className={cn(
                          "aspect-square rounded-2xl flex items-center justify-center text-sm font-medium transition-all",
                          isSelected ? "bg-teal-600 text-white shadow-lg shadow-teal-900/20" : 
                          isPast ? "text-gray-300 cursor-not-allowed" : "text-gray-600 hover:bg-teal-50 hover:text-teal-700"
                        )}
                      >
                        {format(day, 'd')}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white rounded-[2.5rem] shadow-xl p-8 border border-gray-100 flex flex-col">
                <h3 className="text-xl font-semibold mb-6 flex items-center">
                  <Clock className="w-5 h-5 mr-3 text-teal-600" />
                  Available Times
                </h3>
                
                {!selectedDate ? (
                  <div className="flex-grow flex flex-col items-center justify-center text-center p-8 bg-gray-50 rounded-3xl">
                    <CalendarIcon className="w-12 h-12 text-gray-300 mb-4" />
                    <p className="text-gray-500 font-light">Please select a date from the calendar to view available appointments.</p>
                  </div>
                ) : (
                  <div className="flex-grow overflow-y-auto max-h-[400px] pr-2 custom-scrollbar">
                    {slotsLoading ? (
                      <div className="flex items-center justify-center h-full">
                        <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
                      </div>
                    ) : availableSlots.length === 0 ? (
                      <div className="flex flex-col items-center justify-center p-8 bg-orange-50 rounded-3xl border border-orange-100 italic">
                        <Info className="w-8 h-8 text-orange-400 mb-3" />
                        <p className="text-orange-700 text-sm">No availability for this date. Please try another day.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-3">
                        {availableSlots.map((slot) => (
                          <button
                            key={slot.label}
                            onClick={() => setSelectedSlot(slot)}
                            className={cn(
                              "py-4 rounded-2xl border-2 transition-all font-medium text-sm",
                              selectedSlot?.label === slot.label
                                ? "border-teal-600 bg-teal-50 text-teal-700 shadow-sm"
                                : "border-gray-50 bg-white text-gray-700 hover:border-teal-200"
                            )}
                          >
                            {slot.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-8 flex justify-between space-x-4">
                  <button 
                    onClick={() => setStep('service')}
                    className="flex-1 py-4 text-gray-500 font-medium hover:text-gray-900 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    disabled={!selectedSlot}
                    onClick={() => setStep('details')}
                    className={cn(
                      "flex-[2] py-4 rounded-2xl font-semibold transition-all shadow-lg",
                      selectedSlot ? "bg-teal-600 text-white shadow-teal-900/20 hover:bg-teal-700" : "bg-gray-100 text-gray-400 cursor-not-allowed"
                    )}
                  >
                    Continue
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 'details' && (
            <motion.div
              key="step-details"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8"
            >
              <div className="lg:col-span-2 bg-white rounded-[2.5rem] shadow-xl p-8 md:p-12 border border-gray-100">
                <h3 className="text-2xl font-semibold text-gray-900 mb-8">Personal Information</h3>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="text"
                          required
                          value={formData.full_name}
                          onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                          className="w-full pl-12 pr-4 py-4 bg-gray-50 border-0 rounded-2xl focus:ring-2 focus:ring-teal-600 transition-all font-light"
                          placeholder="John Doe"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-5 py-4 bg-gray-50 border-0 rounded-2xl focus:ring-2 focus:ring-teal-600 transition-all font-light"
                        placeholder="john@example.com"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-5 py-4 bg-gray-50 border-0 rounded-2xl focus:ring-2 focus:ring-teal-600 transition-all font-light"
                      placeholder="(555) 000-0000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full px-5 py-4 bg-gray-50 border-0 rounded-2xl focus:ring-2 focus:ring-teal-600 transition-all font-light resize-none h-32"
                      placeholder="Tell us about special requests or medical concerns..."
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-white rounded-[2.5rem] shadow-xl p-8 border border-gray-100">
                  <h4 className="font-semibold text-gray-900 mb-6 pb-4 border-b border-gray-50">Reservation Summary</h4>
                  <div className="space-y-6 mb-8">
                    <div className="flex items-start space-x-4">
                      <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center text-teal-600 shrink-0">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 mb-1 uppercase tracking-wider">Service</p>
                        <p className="font-medium text-gray-900">{selectedService?.name}</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-4">
                      <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center text-teal-600 shrink-0">
                        <CalendarIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 mb-1 uppercase tracking-wider">Date & Time</p>
                        <p className="font-medium text-gray-900">
                          {selectedDate && format(selectedDate, 'MMM d, yyyy')} <br />
                          <span className="text-teal-600">at {selectedSlot?.label}</span>
                        </p>
                      </div>
                    </div>
                    <div className="pt-6 border-t border-gray-50 flex justify-between items-center">
                      <span className="text-sm text-gray-500">Total Price</span>
                      <span className="text-2xl font-bold text-gray-900">${selectedService?.price}</span>
                    </div>
                  </div>

                  <button
                    disabled={!formData.full_name || !formData.email || !formData.phone || bookingLoading}
                    onClick={handleBooking}
                    className={cn(
                      "w-full py-5 rounded-2xl font-semibold transition-all shadow-xl flex items-center justify-center space-x-3",
                      bookingLoading ? "bg-gray-100 text-gray-400" : "bg-teal-900 text-white hover:bg-black"
                    )}
                  >
                    {bookingLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Processing...</span>
                      </>
                    ) : (
                      <>
                        <span>Confirm Appointment</span>
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                  <button 
                    onClick={() => setStep('date-time')}
                    className="w-full mt-4 text-center text-sm text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    Back to schedule
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 'success' && (
            <motion.div
              key="step-success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center bg-white rounded-[3rem] shadow-2xl p-16 border border-teal-50 max-w-2xl mx-auto"
            >
              <div className="w-24 h-24 bg-teal-50 text-teal-600 rounded-full flex items-center justify-center mx-auto mb-10 border border-teal-100">
                <CheckCircle2 className="w-12 h-12" />
              </div>
              <h2 className="text-4xl font-semibold text-gray-900 mb-6 tracking-tight">Appointment Scheduled!</h2>
              <p className="text-lg text-gray-500 leading-relaxed mb-10 font-light">
                Thank you for choosing Lumident. We've sent a confirmation email to <br />
                <span className="font-medium text-gray-900">{formData.email}</span> with your appointment details.
              </p>
              
              <div className="bg-gray-50 rounded-3xl p-8 mb-12 text-left space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-400 uppercase tracking-widest text-[10px] font-bold">Reference ID</span>
                  <span className="font-mono text-gray-900">#LM-{Math.random().toString(36).substr(2, 6).toUpperCase()}</span>
                </div>
                <div className="flex justify-between items-center text-sm pt-4 border-t border-gray-200">
                  <span className="text-gray-400 font-medium">Service</span>
                  <span className="font-semibold text-gray-900">{selectedService?.name}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-400 font-medium">Date</span>
                  <span className="font-semibold text-gray-900">{selectedDate && format(selectedDate, 'MMMM d, yyyy')}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-400 font-medium">Arrival Time</span>
                  <span className="font-semibold text-teal-600">{selectedSlot?.label}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                <a href="/" className="flex-1 py-4 bg-teal-900 text-white rounded-2xl font-semibold hover:bg-black transition-all">
                  Back to Home
                </a>
                <button 
                  onClick={() => window.print()}
                  className="flex-1 py-4 bg-gray-100 text-gray-900 rounded-2xl font-semibold hover:bg-gray-200 transition-all"
                >
                  Download Details
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
