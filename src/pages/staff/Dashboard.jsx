import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { getComplaints } from '../../services/api';
import { Inbox, AlertCircle, CheckCircle, Clock, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Cell, PieChart, Pie
} from 'recharts';

const StaffDashboard = () => {
  const { user } = useSelector(state => state.auth);
  const [stats, setStats] = useState({ total: 0, pending: 0, review: 0, inProgress: 0, resolved: 0, rating: 0 });
  const [assignedTickets, setAssignedTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const tickets = await getComplaints(filter);
        setStats({
          total: tickets.length,
          pending: tickets.filter(t => t.status === 'Open').length,
          review: tickets.filter(t => t.status === 'Review').length,
          inProgress: tickets.filter(t => t.status === 'In Progress').length,
          resolved: tickets.filter(t => ['Resolved', 'Closed'].includes(t.status)).length,
          rating: tickets.filter(t => t.rating).length > 0 
            ? (tickets.filter(t => t.rating).reduce((acc, t) => acc + t.rating, 0) / tickets.filter(t => t.rating).length).toFixed(1)
            : 'N/A'
        });
        setAssignedTickets(tickets.slice(0, 5));
      } catch (err) {
        console.error('Error fetching staff stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [user, filter]);

  const cards = [
    { label: 'Total Assigned', value: stats.total, icon: Inbox, bg: 'bg-gov-primary', color: 'text-white' },
    { label: 'New / Open', value: stats.pending, icon: AlertCircle, bg: 'bg-red-500', color: 'text-white' },
    { label: 'Under Review', value: stats.review, icon: Clock, bg: 'bg-indigo-500', color: 'text-white' },
    { label: 'In Progress', value: stats.inProgress, icon: Clock, bg: 'bg-amber-500', color: 'text-white' },
    { label: 'Resolved / Closed', value: stats.resolved, icon: CheckCircle, bg: 'bg-emerald-500', color: 'text-white' },
    { 
      label: 'Satisfaction Score', 
      value: stats.rating === 'N/A' ? 'No Rating' : `${stats.rating} / 5`, 
      icon: Star, 
      bg: stats.rating === 'N/A' ? 'bg-slate-400' : (stats.rating >= 4 ? 'bg-emerald-600' : (stats.rating >= 2.5 ? 'bg-amber-500' : 'bg-red-600')), 
      color: 'text-white' 
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Team Dashboard</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="px-2 py-0.5 bg-gov-light text-gov-primary rounded text-xs font-bold border border-gov-mid/20">
              {user?.department || 'General'}
            </span>
            <span className="text-slate-400 text-xs font-medium">Department Unit</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-3 bg-white p-1.5 rounded-xl shadow-sm border border-slate-200">
            <span className="text-[10px] font-black text-slate-400 ml-2 uppercase tracking-widest">View Range:</span>
            <select 
              value={filter} 
              onChange={(e) => setFilter(e.target.value)}
              className="bg-transparent border-none text-xs font-bold text-gov-primary focus:ring-0 cursor-pointer pr-8"
            >
              <option value="all">All Time</option>
              <option value="daily">Last 24 Hours</option>
              <option value="weekly">Last 7 Days</option>
              <option value="monthly">Last Month</option>
              <option value="yearly">Last Year</option>
            </select>
          </div>
          <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
              <Clock size={16} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Last Update</p>
              <p className="text-xs font-bold text-slate-700">{new Date().toLocaleTimeString()}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
        {cards.map((card, i) => (
          <div key={i} className="card p-5 flex flex-col gap-3 group hover:border-gov-mid transition-all cursor-default">
            <div className={`${card.bg} w-10 h-10 rounded-xl ${card.color} flex items-center justify-center shadow-lg shrink-0 group-hover:scale-110 transition-transform`}>
              <card.icon size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">{card.label}</p>
              <h3 className="text-2xl font-black text-slate-900">{card.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Graphs Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-2">
          <h3 className="text-base font-bold text-slate-900 mb-6 flex items-center gap-2">
            <div className="w-1.5 h-4 bg-gov-primary rounded-full"></div>
            Weekly Performance Trend
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { name: 'New', value: stats.pending },
                { name: 'Review', value: stats.review },
                { name: 'Active', value: stats.inProgress },
                { name: 'Done', value: stats.resolved }
              ]} barSize={40}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 600 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  <Cell fill="#ef4444" />
                  <Cell fill="#6366f1" />
                  <Cell fill="#f59e0b" />
                  <Cell fill="#10b981" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-base font-bold text-slate-900 mb-6 flex items-center gap-2">
            <div className="w-1.5 h-4 bg-amber-500 rounded-full"></div>
            Status Share
          </h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: 'New', value: stats.pending, color: '#ef4444' },
                    { name: 'Review', value: stats.review, color: '#6366f1' },
                    { name: 'Active', value: stats.inProgress, color: '#f59e0b' },
                    { name: 'Done', value: stats.resolved, color: '#10b981' }
                  ]}
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  <Cell fill="#ef4444" />
                  <Cell fill="#6366f1" />
                  <Cell fill="#f59e0b" />
                  <Cell fill="#10b981" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-4">
            {[
              { label: 'New', color: 'bg-red-500' },
              { label: 'Review', color: 'bg-indigo-500' },
              { label: 'Active', color: 'bg-amber-500' },
              { label: 'Done', color: 'bg-emerald-500' }
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${item.color}`}></div>
                  <span className="text-slate-500 font-medium">{item.label}</span>
                </div>
                <span className="font-bold text-slate-700">
                  {i === 0 ? stats.pending : i === 1 ? stats.review : i === 2 ? stats.inProgress : stats.resolved}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recent Assignments</h2>
            <p className="text-xs text-slate-500 mt-0.5">Tickets requiring immediate attention</p>
          </div>
          <Link to="/staff/tickets" className="btn btn-secondary text-xs h-9 font-bold">
            Manage All Tickets →
          </Link>
        </div>

        <div className="card overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Ticket Details</th>
                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Student Name</th>
                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Current Status</th>
                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="4" className="px-6 py-8 text-center text-slate-400 italic">Syncing assignments...</td></tr>
              ) : assignedTickets.length === 0 ? (
                <tr><td colSpan="4" className="px-6 py-12 text-center text-slate-500 font-medium">No tickets assigned to your department.</td></tr>
              ) : assignedTickets.map((ticket) => (
                <tr key={ticket._id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-slate-900 font-mono group-hover:text-gov-primary transition-colors">{ticket.complaintId}</p>
                    <p className="text-xs text-slate-500 truncate max-w-[200px] mt-0.5">{ticket.subject}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-slate-700">{ticket.user?.name || 'Unknown'}</p>
                    <p className="text-[10px] text-slate-400">Student ID: {ticket.user?.rollNo || 'N/A'}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`badge badge-${ticket.status.toLowerCase().replace(' ', '-')}`}>
                      {ticket.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      to={`/staff/tickets/${ticket._id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:bg-gov-primary hover:text-white hover:border-gov-primary transition-all shadow-sm"
                    >
                      Process →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;
