import { Calendar, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-100 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center space-x-2 mb-6">
              <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center">
                <Calendar className="text-white w-5 h-5" />
              </div>
              <span className="text-lg font-semibold text-gray-900 tracking-tight">Lumident</span>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed">
              Experience the future of dental care. We combine advanced technology with a 
              human touch to provide a calm and refined clinical experience.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-6">Clinic</h4>
            <ul className="space-y-4">
              <li><Link to="/#services" className="text-sm text-gray-600 hover:text-teal-600">Our Services</Link></li>
              <li><Link to="/#about" className="text-sm text-gray-600 hover:text-teal-600">Meet the Team</Link></li>
              <li><Link to="/booking" className="text-sm text-gray-600 hover:text-teal-600">Book Online</Link></li>
              <li><Link to="/admin" className="text-sm text-gray-600 hover:text-teal-600">Admin Portal</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-6">Connect</h4>
            <ul className="space-y-4">
              <li className="flex items-center space-x-3 text-sm text-gray-600">
                <Phone className="w-4 h-4 text-teal-600" />
                <span>(555) 123-4567</span>
              </li>
              <li className="flex items-center space-x-3 text-sm text-gray-600">
                <Mail className="w-4 h-4 text-teal-600" />
                <span>hello@lumident.clinic</span>
              </li>
              <li className="flex items-center space-x-3 text-sm text-gray-600">
                <MapPin className="w-4 h-4 text-teal-600" />
                <span>123 Medical Plaza, San Francisco, CA</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-6">Hours</h4>
            <ul className="space-y-2">
              <li className="flex justify-between text-sm text-gray-600">
                <span>Mon - Fri</span>
                <span>9:00 - 18:00</span>
              </li>
              <li className="flex justify-between text-sm text-gray-600">
                <span>Sat</span>
                <span>10:00 - 16:00</span>
              </li>
              <li className="flex justify-between text-sm text-gray-400">
                <span>Sun</span>
                <span>Closed</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-200 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-xs text-gray-400 mb-4 md:mb-0">
            © {new Date().getFullYear()} Lumident Dental Clinic. All rights reserved.
          </p>
          <div className="flex space-x-6">
            <span className="text-xs text-gray-400 hover:text-gray-600 cursor-pointer">Privacy Policy</span>
            <span className="text-xs text-gray-400 hover:text-gray-600 cursor-pointer">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
