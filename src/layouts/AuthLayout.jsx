import { Outlet } from 'react-router-dom';
import VantaBackground from '../components/VantaBackground';

const AuthLayout = () => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <VantaBackground />
      {/* Decorative circles */}
      <div className="fixed top-[-80px] left-[-80px] w-72 h-72 rounded-full bg-white/5 pointer-events-none" />
      <div className="fixed bottom-[-60px] right-[-60px] w-96 h-96 rounded-full bg-white/5 pointer-events-none" />

      <div className="relative w-full max-w-md">
        {/* Logo Card — floated above main card */}
        <div className="flex flex-col items-center mb-6 animate-fade-in">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-white/30 blur-xl scale-125" />
            <div className="relative w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-2xl p-3">
              <img
                src="/images/logo.png"
                alt="Hunarmand Punjab"
                className="w-full h-full object-contain"
                style={{ filter: 'none' }}
              />
            </div>
          </div>
          <h1 className="mt-4 text-white text-2xl font-bold tracking-tight text-center drop-shadow">
            Hunarmand Punjab
          </h1>
          <p className="text-emerald-200 text-sm font-medium text-center mt-1">
            Complaint Management System
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden animate-fade-in">
          <div className="h-1.5 w-full bg-gradient-to-r from-gov-dark via-gov-mid to-gov-accent" />
          <div className="p-8">
            <Outlet />
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-emerald-300/70 text-xs mt-6">
          © {new Date().getFullYear()} Hunarmand Punjab · All rights reserved
        </p>
      </div>
    </div>
  );
};

export default AuthLayout;
