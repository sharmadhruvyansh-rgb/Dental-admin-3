import React, { useEffect, useState } from 'react';
import { apiService } from '../../services/apiService';
import { BusinessHours, BlockedDate } from '../../types';
import { Save, Plus, Trash2, Calendar, Clock, Lock } from 'lucide-react';
import { cn } from '../../lib/utils';
import { format } from 'date-fns';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function SchedulePanel() {
  const [hours, setHours] = useState<BusinessHours[]>([]);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [newBlockedDate, setNewBlockedDate] = useState({ date: '', reason: '' });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [h, b] = await Promise.all([
        apiService.getBusinessHours(),
        apiService.getBlockedDates()
      ]);
      setHours(h);
      setBlockedDates(b);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateHour(id: string, updates: Partial<BusinessHours>) {
    try {
      await apiService.updateBusinessHour(id, updates);
      setHours(hours.map(h => h.id === id ? { ...h, ...updates } : h));
    } catch (err) {
      console.error(err);
    }
  }

  async function handleAddBlockedDate(e: React.FormEvent) {
    e.preventDefault();
    if (!newBlockedDate.date) return;
    try {
      await apiService.addBlockedDate(newBlockedDate.date, newBlockedDate.reason);
      setNewBlockedDate({ date: '', reason: '' });
      loadData();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleDeleteBlockedDate(id: string) {
    try {
      await apiService.deleteBlockedDate(id);
      loadData();
    } catch (err) {
      console.error(err);
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="w-8 h-8 border-4 border-gray-100 border-t-black rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-12">
      {/* Business Hours */}
      <section>
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Business Hours</h2>
          <p className="text-sm text-gray-500 mt-1">Set the weekly operational schedule of the clinic.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {hours.map((h) => (
            <div key={h.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900">{WEEKDAYS[h.weekday]}</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="sr-only peer"
                    checked={h.is_open}
                    onChange={(e) => handleUpdateHour(h.id, { is_open: e.target.checked })}
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
                </label>
              </div>

              <div className={cn("grid grid-cols-2 gap-4", !h.is_open && "opacity-30 pointer-events-none")}>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Open</label>
                  <input 
                    type="time" 
                    value={h.start_time.substring(0, 5)}
                    onChange={(e) => handleUpdateHour(h.id, { start_time: e.target.value })}
                    className="w-full bg-gray-50 border-0 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-black"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Close</label>
                  <input 
                    type="time" 
                    value={h.end_time.substring(0, 5)}
                    onChange={(e) => handleUpdateHour(h.id, { end_time: e.target.value })}
                    className="w-full bg-gray-50 border-0 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-black"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Blocked Dates */}
      <section>
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Blocked Dates</h2>
          <p className="text-sm text-gray-500 mt-1">Prevent any bookings on specific holidays or closed days.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm">
              <h3 className="text-lg font-bold mb-6 flex items-center">
                <Lock className="w-5 h-5 mr-3 text-red-500" />
                Add Blocked Date
              </h3>
              <form onSubmit={handleAddBlockedDate} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Select Date</label>
                  <input 
                    type="date"
                    required
                    value={newBlockedDate.date}
                    onChange={(e) => setNewBlockedDate({ ...newBlockedDate, date: e.target.value })}
                    className="w-full bg-gray-50 border-0 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-black font-light"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Reason (Visible to staff)</label>
                  <input 
                    type="text"
                    value={newBlockedDate.reason}
                    onChange={(e) => setNewBlockedDate({ ...newBlockedDate, reason: e.target.value })}
                    className="w-full bg-gray-50 border-0 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-black placeholder:text-gray-400"
                    placeholder="e.g. Annual Holiday"
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full bg-black text-white py-4 rounded-2xl font-bold hover:bg-gray-800 transition-all shadow-xl shadow-black/10 flex items-center justify-center space-x-2"
                >
                  <Plus className="w-5 h-5" />
                  <span>Block This Date</span>
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100 uppercase tracking-widest text-[10px] font-bold text-gray-400">
                  <tr>
                    <th className="px-8 py-5">Date</th>
                    <th className="px-8 py-5">Reason</th>
                    <th className="px-8 py-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {blockedDates.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-8 py-12 text-center text-gray-400 italic font-light">No dates are currently blocked.</td>
                    </tr>
                  ) : blockedDates.map((d) => (
                    <tr key={d.id} className="hover:bg-gray-50/50">
                      <td className="px-8 py-5 font-bold text-gray-900">{format(new Date(d.blocked_date), 'MMM d, yyyy')}</td>
                      <td className="px-8 py-5 text-sm text-gray-500">{d.reason || 'No reason provided'}</td>
                      <td className="px-8 py-5 text-right">
                        <button 
                          onClick={() => handleDeleteBlockedDate(d.id)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
