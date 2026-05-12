import { useEffect, useState } from 'react';
import { apiService } from '../../services/apiService';
import { Appointment } from '../../types';
import { format, parseISO } from 'date-fns';
import { Search, Filter, MoreHorizontal, Check, X, Calendar, Phone, Mail, Clock } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function AppointmentsPanel() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'confirmed' | 'cancelled'>('all');

  useEffect(() => {
    loadAppointments();
  }, []);

  async function loadAppointments() {
    setLoading(true);
    try {
      const data = await apiService.getAppointments();
      setAppointments(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusUpdate(id: string, status: string) {
    try {
      await apiService.updateAppointmentStatus(id, status);
      await loadAppointments();
    } catch (err) {
      console.error(err);
    }
  }

  const filteredAppointments = appointments.filter(a => filter === 'all' || a.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search patient, email, or ID..." 
            className="pl-12 pr-4 py-2.5 bg-gray-50 border-0 rounded-2xl text-sm focus:ring-2 focus:ring-black w-full md:w-80"
          />
        </div>
        <div className="flex items-center space-x-2 bg-gray-50 p-1.5 rounded-2xl border border-gray-100">
          {(['all', 'pending', 'confirmed', 'cancelled'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-4 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all",
                filter === f ? "bg-white text-black shadow-sm" : "text-gray-500 hover:text-gray-900"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-[#FBFCFD] border-b border-gray-100">
              <tr>
                <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Patient</th>
                <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Service</th>
                <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Schedule</th>
                <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Status</th>
                <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-8 py-6"><div className="h-4 bg-gray-100 rounded w-32" /></td>
                    <td className="px-8 py-6"><div className="h-4 bg-gray-100 rounded w-24" /></td>
                    <td className="px-8 py-6"><div className="h-4 bg-gray-100 rounded w-40" /></td>
                    <td className="px-8 py-6"><div className="h-4 bg-gray-100 rounded w-16" /></td>
                    <td className="px-8 py-6"><div className="h-8 bg-gray-100 rounded w-8 ml-auto" /></td>
                  </tr>
                ))
              ) : filteredAppointments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center text-gray-400 font-light italic">
                    No appointments found matching your criteria.
                  </td>
                </tr>
              ) : filteredAppointments.map((appt) => (
                <tr key={appt.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="font-semibold text-gray-900 mb-1">{appt.full_name}</div>
                    <div className="flex items-center text-xs text-gray-400">
                      <Mail className="w-3 h-3 mr-1.5" />
                      {appt.email}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="text-sm font-medium text-gray-800">{appt.service?.name}</div>
                    <div className="text-[10px] text-gray-400 flex items-center mt-1">
                      <Clock className="w-2.5 h-2.5 mr-1" />
                      {appt.service?.duration_minutes} min
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center text-sm font-medium text-gray-900 mb-1">
                      <Calendar className="w-3.5 h-3.5 mr-2 text-teal-600" />
                      {format(parseISO(appt.appointment_date), 'MMM d, yyyy')}
                    </div>
                    <div className="text-xs text-gray-500 pl-5">
                      at {appt.start_time.substring(0, 5)}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                      appt.status === 'confirmed' ? "bg-green-50 text-green-700" :
                      appt.status === 'pending' ? "bg-yellow-50 text-yellow-700" :
                      "bg-red-50 text-red-700"
                    )}>
                      {appt.status}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {appt.status === 'pending' && (
                        <>
                          <button 
                            onClick={() => handleStatusUpdate(appt.id, 'confirmed')}
                            className="p-2 bg-green-50 text-green-600 rounded-xl hover:bg-green-100 transition-colors"
                            title="Confirm"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleStatusUpdate(appt.id, 'cancelled')}
                            className="p-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors"
                            title="Cancel"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      <button className="p-2 bg-gray-50 text-gray-400 rounded-xl hover:bg-gray-100 transition-colors">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
