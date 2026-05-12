import React, { useEffect, useState } from 'react';
import { apiService } from '../../services/apiService';
import { ClinicSettings } from '../../types';
import { Save, Mail, Phone, MapPin, Globe, Loader2, CheckCircle2, Clock } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function SettingsPanel() {
  const [settings, setSettings] = useState<ClinicSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    apiService.getSettings().then(setSettings).finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setSuccess(false);
    try {
      await apiService.updateSettings(settings);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="w-8 h-8 border-4 border-gray-100 border-t-black rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-4xl">
      <div className="mb-10">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Clinic Settings</h2>
        <p className="text-sm text-gray-500 mt-1">Update clinical details and system booking parameters.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* General Info */}
          <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm md:col-span-2">
            <h3 className="text-lg font-bold mb-8 flex items-center">
              <Globe className="w-5 h-5 mr-3 text-teal-600" />
              General Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Clinic Name</label>
                <input 
                  type="text"
                  value={settings?.clinic_name}
                  onChange={(e) => setSettings({ ...settings!, clinic_name: e.target.value })}
                  className="w-full bg-gray-50 border-0 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-black text-lg font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Contact Email</label>
                <div className="relative">
                  <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300" />
                  <input 
                    type="email"
                    value={settings?.clinic_email}
                    onChange={(e) => setSettings({ ...settings!, clinic_email: e.target.value })}
                    className="w-full bg-gray-50 border-0 rounded-2xl pl-16 pr-6 py-4 focus:ring-2 focus:ring-black"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Contact Phone</label>
                <div className="relative">
                  <Phone className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300" />
                  <input 
                    type="text"
                    value={settings?.clinic_phone}
                    onChange={(e) => setSettings({ ...settings!, clinic_phone: e.target.value })}
                    className="w-full bg-gray-50 border-0 rounded-2xl pl-16 pr-6 py-4 focus:ring-2 focus:ring-black"
                  />
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Address</label>
                <div className="relative">
                  <MapPin className="absolute left-6 top-6 w-5 h-5 text-gray-300" />
                  <textarea 
                    value={settings?.clinic_address}
                    onChange={(e) => setSettings({ ...settings!, clinic_address: e.target.value })}
                    className="w-full bg-gray-50 border-0 rounded-2xl pl-16 pr-6 py-4 focus:ring-2 focus:ring-black h-32 resize-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Booking Parameters */}
          <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm md:col-span-2">
            <h3 className="text-lg font-bold mb-8 flex items-center">
              <Clock className="w-5 h-5 mr-3 text-teal-600" />
              Booking Rules
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Slot Interval</label>
                <p className="text-[10px] text-gray-400 mb-3 italic">Determines the gap between start times.</p>
                <select
                  value={settings?.slot_interval_minutes}
                  onChange={(e) => setSettings({ ...settings!, slot_interval_minutes: Number(e.target.value) })}
                  className="w-full bg-gray-50 border-0 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-black font-semibold"
                >
                  {[15, 30, 45, 60].map(v => <option key={v} value={v}>{v} minutes</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Booking Notice</label>
                <p className="text-[10px] text-gray-400 mb-3 italic">Minimum advance time required for bookings.</p>
                <select
                  value={settings?.booking_notice_hours}
                  onChange={(e) => setSettings({ ...settings!, booking_notice_hours: Number(e.target.value) })}
                  className="w-full bg-gray-50 border-0 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-black font-semibold"
                >
                  {[1, 2, 4, 12, 24, 48].map(v => <option key={v} value={v}>{v} hours</option>)}
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-6">
          <button
            type="submit"
            disabled={saving}
            className={cn(
              "px-10 py-5 rounded-2xl font-bold transition-all shadow-2xl flex items-center space-x-3",
              saving ? "bg-gray-100 text-gray-400" : "bg-black text-white hover:bg-gray-800 shadow-black/10"
            )}
          >
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            <span>Save Settings</span>
          </button>
          
          {success && (
            <div className="flex items-center text-green-600 font-bold text-sm animate-in fade-in slide-in-from-left-2 transition-all">
              <CheckCircle2 className="w-5 h-5 mr-2" />
              Settings updated successfully
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
