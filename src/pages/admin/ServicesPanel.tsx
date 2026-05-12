import React, { useEffect, useState } from 'react';
import { apiService } from '../../services/apiService';
import { Service } from '../../types';
import { Plus, Edit2, Trash2, Clock, DollarSign, Loader2, Scissors } from 'lucide-react';
import { cn } from '../../lib/utils';
import { supabase } from '../../lib/supabase';
import { motion } from 'motion/react';

export default function ServicesPanel() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState<Partial<Service> | null>(null);

  useEffect(() => {
    loadServices();
  }, []);

  async function loadServices() {
    setLoading(true);
    try {
      const data = await apiService.getAllServicesAdmin();
      setServices(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingService) return;

    try {
      if (editingService.id) {
        await supabase.from('services').update(editingService).eq('id', editingService.id);
      } else {
        await supabase.from('services').insert([editingService]);
      }
      setShowModal(false);
      setEditingService(null);
      await loadServices();
    } catch (err) {
      console.error(err);
    }
  }

  async function toggleActive(service: Service) {
    try {
      await supabase.from('services').update({ is_active: !service.is_active }).eq('id', service.id);
      await loadServices();
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">Services Inventory</h2>
          <p className="text-sm text-gray-500 mt-1">Manage treatments, prices, and availability.</p>
        </div>
        <button 
          onClick={() => {
            setEditingService({ name: '', description: '', duration_minutes: 30, price: 0, is_active: true });
            setShowModal(true);
          }}
          className="bg-black text-white px-6 py-3 rounded-2xl text-sm font-semibold hover:bg-gray-800 transition-all flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Service</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {loading ? (
          Array(3).fill(0).map((_, i) => (
            <div key={i} className="h-64 bg-white rounded-[2rem] animate-pulse border border-gray-100" />
          ))
        ) : (
          services.map((service) => (
            <div 
              key={service.id} 
              className={cn(
                "bg-white rounded-[2rem] p-8 border transition-all duration-300 relative group",
                service.is_active ? "border-gray-100 shadow-sm" : "border-gray-100 opacity-60 grayscale"
              )}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-teal-600 group-hover:bg-teal-600 group-hover:text-white transition-colors duration-500">
                  <Scissors className="w-5 h-5" />
                </div>
                <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => {
                      setEditingService(service);
                      setShowModal(true);
                    }}
                    className="p-2 hover:bg-blue-50 text-blue-600 rounded-xl"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button className="p-2 hover:bg-red-50 text-red-600 rounded-xl">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <h3 className="text-lg font-bold text-gray-900 mb-2">{service.name}</h3>
              <p className="text-sm text-gray-500 mb-8 line-clamp-2 leading-relaxed h-10">{service.description}</p>
              
              <div className="flex items-center justify-between pt-6 border-t border-gray-50">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center text-xs text-gray-500">
                    <Clock className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
                    {service.duration_minutes}m
                  </div>
                  <div className="flex items-center text-xs text-gray-500 font-bold">
                    <DollarSign className="w-3.5 h-3.5 mr-1 text-teal-600" />
                    {service.price}
                  </div>
                </div>
                <button
                  onClick={() => toggleActive(service)}
                  className={cn(
                    "text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-xl transition-all",
                    service.is_active ? "bg-green-50 text-green-700" : "bg-gray-200 text-gray-500"
                  )}
                >
                  {service.is_active ? 'Active' : 'Disabled'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[2.5rem] w-full max-w-lg relative z-10 shadow-2xl overflow-hidden"
          >
            <div className="p-10">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                {editingService?.id ? 'Edit Service' : 'Add Service'}
              </h3>
              <p className="text-sm text-gray-500 mb-10">Configure the treatment details and pricing.</p>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Service Name</label>
                  <input
                    type="text"
                    required
                    value={editingService?.name || ''}
                    onChange={(e) => setEditingService({ ...editingService, name: e.target.value })}
                    className="w-full px-5 py-3.5 bg-gray-50 border-0 rounded-2xl focus:ring-2 focus:ring-black transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                  <textarea
                    required
                    value={editingService?.description || ''}
                    onChange={(e) => setEditingService({ ...editingService, description: e.target.value })}
                    className="w-full px-5 py-3.5 bg-gray-50 border-0 rounded-2xl focus:ring-2 focus:ring-black transition-all h-24 resize-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Duration (min)</label>
                    <input
                      type="number"
                      required
                      value={editingService?.duration_minutes || ''}
                      onChange={(e) => setEditingService({ ...editingService, duration_minutes: Number(e.target.value) })}
                      className="w-full px-5 py-3.5 bg-gray-50 border-0 rounded-2xl focus:ring-2 focus:ring-black transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Price ($)</label>
                    <input
                      type="number"
                      required
                      value={editingService?.price || ''}
                      onChange={(e) => setEditingService({ ...editingService, price: Number(e.target.value) })}
                      className="w-full px-5 py-3.5 bg-gray-50 border-0 rounded-2xl focus:ring-2 focus:ring-black transition-all"
                    />
                  </div>
                </div>
                
                <div className="pt-6 flex space-x-4">
                  <button 
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 py-4 bg-gray-100 text-gray-600 rounded-2xl font-bold hover:bg-gray-200 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-4 bg-black text-white rounded-2xl font-bold hover:bg-gray-800 transition-all shadow-xl shadow-black/10"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
