import { format } from 'date-fns';
import { supabase } from '../lib/supabase';
import { Appointment, ClinicSettings, Service, BusinessHours, BlockedDate } from '../types';

export const apiService = {
  // Services
  async getServices() {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('is_active', true)
      .order('price', { ascending: true });
    if (error) throw error;
    return data as Service[];
  },

  async getAllServicesAdmin() {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .order('is_active', { ascending: false });
    if (error) throw error;
    return data as Service[];
  },

  // Appointments
  async createAppointment(appointment: Omit<Appointment, 'id' | 'created_at' | 'status'>) {
    const { data, error } = await supabase
      .from('appointments')
      .insert([{ ...appointment, status: 'pending' }])
      .select()
      .single();
    if (error) throw error;
    return data as Appointment;
  },

  async getAppointments() {
    const { data, error } = await supabase
      .from('appointments')
      .select('*, service:services(*)')
      .order('appointment_date', { ascending: true })
      .order('start_time', { ascending: true });
    if (error) throw error;
    return data as Appointment[];
  },

  async updateAppointmentStatus(id: string, status: string) {
    const { data, error } = await supabase
      .from('appointments')
      .update({ status })
      .eq('id', id);
    if (error) throw error;
    return data;
  },

  // Settings
  async getSettings() {
    const { data, error } = await supabase
      .from('clinic_settings')
      .select('*')
      .single();
    if (error) throw error;
    return data as ClinicSettings;
  },

  async updateSettings(settings: Partial<ClinicSettings>) {
    const { data, error } = await supabase
      .from('clinic_settings')
      .update(settings)
      .eq('id', settings.id);
    if (error) throw error;
    return data;
  },

  // Business Hours
  async getBusinessHours() {
    const { data, error } = await supabase
      .from('business_hours')
      .select('*')
      .order('weekday', { ascending: true });
    if (error) throw error;
    return data as BusinessHours[];
  },

  async updateBusinessHour(id: string, updates: Partial<BusinessHours>) {
    const { data, error } = await supabase
      .from('business_hours')
      .update(updates)
      .eq('id', id);
    if (error) throw error;
    return data;
  },

  // Blocked Dates
  async getBlockedDates() {
    const { data, error } = await supabase
      .from('blocked_dates')
      .select('*')
      .order('blocked_date', { ascending: true });
    if (error) throw error;
    return data as BlockedDate[];
  },

  async addBlockedDate(date: string, reason: string) {
    const { data, error } = await supabase
      .from('blocked_dates')
      .insert([{ blocked_date: date, reason }])
      .select()
      .single();
    if (error) throw error;
    return data as BlockedDate;
  },

  async deleteBlockedDate(id: string) {
    const { error } = await supabase
      .from('blocked_dates')
      .delete()
      .eq('id', id);
    if (error) throw error;
  }
};
