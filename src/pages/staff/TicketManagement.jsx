import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { getComplaints, updateComplaintStatus } from '../../services/api';
import { Filter, MessageSquare, CheckCircle, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { getSocket, requestActiveViews } from '../../utils/socket';

const TicketManagement = () => {
  const { user }    = useSelector(state => state.auth);
  const [tickets, setTickets]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [statusFilter, setFilter] = useState('All');
  const [activeViews, setActiveViews] = useState({});

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const all = await getComplaints();
      setTickets(all);
    } catch (err) {
      toast.error('Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTickets(); }, [user]);

  useEffect(() => {
    const socket = getSocket();
    if (socket) {
      requestActiveViews();

      const handleSync = (views) => {
        setActiveViews(views);
      };

      const handleUpdate = (data) => {
        setActiveViews(prev => {
          const next = { ...prev };
          if (data.viewers.length > 0) {
            next[data.ticketId] = data.viewers;
          } else {
            delete next[data.ticketId];
          }
          return next;
        });
      };

      socket.on('active_views_sync', handleSync);
      socket.on('ticket_viewers_update', handleUpdate);

      return () => {
        socket.off('active_views_sync', handleSync);
        socket.off('ticket_viewers_update', handleUpdate);
      };
    }
  }, []);

  const handleAction = async (id, status) => {
    try {
      await updateComplaintStatus(id, status);
      toast.success(`Ticket marked as ${status}`);
      fetchTickets();
    } catch { toast.error('Action failed'); }
  };

  const filtered = statusFilter === 'All'
    ? tickets
    : tickets.filter(t => t.status === statusFilter);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Ticket Management</h1>
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-slate-400" />
          <select className="input h-10 text-sm w-auto" value={statusFilter} onChange={e => setFilter(e.target.value)}>
            <option value="All">All Status</option>
            {['Open', 'In Progress', 'Pending', 'Resolved'].map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="card p-12 text-center text-slate-400">Loading…</div>
        ) : filtered.length > 0 ? filtered.map(ticket => (
          <div key={ticket._id} className="card p-5 hover:border-gov-mid/40 transition-all">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="text-xs font-mono font-bold text-gov-primary">{ticket.complaintId}</span>
                  <span className={`badge badge-${ticket.status.toLowerCase().replace(' ', '-')}`}>
                    {ticket.status}
                  </span>
                  <span className="text-xs text-slate-400">{new Date(ticket.createdAt).toLocaleDateString()}</span>
                  
                  {activeViews[ticket._id] && activeViews[ticket._id].filter(v => v._id !== user?._id).length > 0 && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                      👀 {activeViews[ticket._id].filter(v => v._id !== user?._id).map(v => v.name).join(', ')} viewing
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-slate-900 truncate">{ticket.subject}</h3>
                <p className="text-sm text-slate-500 truncate mt-0.5">{ticket.description}</p>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <div className="h-5 w-5 rounded-full bg-gov-light text-gov-primary flex items-center justify-center text-[9px] font-bold">
                      {ticket.user?.name?.charAt(0) || 'U'}
                    </div>
                    {ticket.user?.name} · {ticket.user?.rollNo}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-slate-400">
                    <MessageSquare size={13} /> {ticket.messages?.length || 0} replies
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2 border-t md:border-t-0 pt-3 md:pt-0 shrink-0">
                <Link to={`/staff/tickets/${ticket._id}`} className="btn btn-secondary py-1.5 px-3 text-sm">
                  <Eye size={15} /> View
                </Link>
                {ticket.status === 'Open' && (
                  <button
                    onClick={() => handleAction(ticket._id, 'In Progress')}
                    className="btn btn-primary py-1.5 px-3 text-sm"
                  >
                    Accept
                  </button>
                )}
                {ticket.status === 'In Progress' && (
                  <button
                    onClick={() => handleAction(ticket._id, 'Resolved')}
                    className="btn bg-emerald-600 text-white hover:bg-emerald-700 py-1.5 px-3 text-sm"
                  >
                    <CheckCircle size={15} /> Resolve
                  </button>
                )}
              </div>
            </div>
          </div>
        )) : (
          <div className="card p-14 text-center border-dashed bg-slate-50">
            <p className="text-slate-400 font-medium">No tickets for this filter.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TicketManagement;
