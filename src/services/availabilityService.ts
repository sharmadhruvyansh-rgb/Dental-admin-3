import { addMinutes, format, isAfter, isBefore, isSameDay, parse, startOfDay } from 'date-fns';
import { supabase } from '../lib/supabase';
import { Appointment, BlockedDate, BusinessHours, ClinicSettings, Service, TimeSlot } from '../types';

export const availabilityService = {
  async getAvailableSlots(date: Date, service: Service): Promise<TimeSlot[]> {
    const weekday = date.getDay();
    const dateStr = format(date, 'yyyy-MM-dd');

    // 1. Get business hours for this day
    const { data: businessHours } = await supabase
      .from('business_hours')
      .select('*')
      .eq('weekday', weekday)
      .single();

    if (!businessHours || !businessHours.is_open) return [];

    // 2. Check if date is blocked
    const { data: isBlocked } = await supabase
      .from('blocked_dates')
      .select('id')
      .eq('blocked_date', dateStr)
      .maybeSingle();

    if (isBlocked) return [];

    // 3. Get clinic settings
    const { data: settings } = await supabase
      .from('clinic_settings')
      .select('*')
      .single();

    if (!settings) return [];

    // 4. Get existing appointments for this day
    const { data: appointments } = await supabase
      .from('appointments')
      .select('*')
      .eq('appointment_date', dateStr)
      .neq('status', 'cancelled');

    // 5. Generate slots
    const slots: TimeSlot[] = [];
    const clinicStart = parse(businessHours.start_time, 'HH:mm:ss', date);
    const clinicEnd = parse(businessHours.end_time, 'HH:mm:ss', date);
    const interval = settings.slot_interval_minutes;
    const duration = service.duration_minutes;
    const noticeHours = settings.booking_notice_hours;
    const now = new Date();

    let currentSlotStart = clinicStart;

    while (isBefore(addMinutes(currentSlotStart, duration), addMinutes(clinicEnd, 1))) {
      const currentSlotEnd = addMinutes(currentSlotStart, duration);
      
      // Time Safety: Check booking notice
      const isTooSoon = isAfter(addMinutes(now, noticeHours * 60), currentSlotStart);
      
      if (!isTooSoon) {
        // Check overlap with existing appointments
        const hasOverlap = (appointments || []).some((appt: Appointment) => {
          const apptStart = parse(appt.start_time, 'HH:mm:ss', date);
          const apptEnd = parse(appt.end_time, 'HH:mm:ss', date);
          
          // Overlap rule: new_start < existing_end AND new_end > existing_start
          return currentSlotStart < apptEnd && currentSlotEnd > apptStart;
        });

        if (!hasOverlap) {
          slots.push({
            start: currentSlotStart,
            end: currentSlotEnd,
            label: format(currentSlotStart, 'HH:mm'),
          });
        }
      }

      currentSlotStart = addMinutes(currentSlotStart, interval);
    }

    return slots;
  }
};
