import React, { useState, useEffect } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import AnnouncementBanner from '../components/AnnouncementBanner';
import { useSelector } from 'react-redux';
import { initSocket } from '../utils/socket';
import { toast } from 'react-hot-toast';

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isAuthenticated, user } = useSelector(state => state.auth);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (isAuthenticated && user) {
      const socket = initSocket(user._id);

      const handleNotify = (data) => {
        setUnreadCount(prev => prev + 1);
        toast.success(data.message, {
            icon: '🔔',
            duration: 5000,
            style: { borderRadius: '10px', background: '#333', color: '#fff' }
        });
      };

      socket.on('notification', handleNotify);
      socket.on('staff_notification', handleNotify);

      return () => {
        socket.off('notification', handleNotify);
        socket.off('staff_notification', handleNotify);
      };
    }
  }, [isAuthenticated, user]);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <AnnouncementBanner />
        <Navbar toggleSidebar={toggleSidebar} unreadCount={unreadCount} setUnreadCount={setUnreadCount} />
        
        <main className="flex-1 overflow-y-auto p-4 lg:p-8 scroll-smooth">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
