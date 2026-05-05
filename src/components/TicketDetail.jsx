import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getComplaintById, addMessage, updateComplaintStatus, rateComplaint } from '../services/api';
import { useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import { Send, Paperclip, ChevronLeft, CheckCircle2, AlertCircle, X, Star } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

import { joinTicket, leaveTicket, getSocket } from '../utils/socket';

const TicketDetail = ({ viewType }) => {
  const { id }     = useParams();
  const navigate   = useNavigate();
  const { user }   = useSelector(state => state.auth);
  const [ticket, setTicket]       = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending]     = useState(false);
  const [viewers, setViewers]     = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const chatEndRef = useRef(null);

  const fetchTicket = async () => {
    const data = await getComplaintById(id);
    if (!data) {
      toast.error('Ticket not found');
      navigate(`/${viewType}/dashboard`);
      return;
    }
    setTicket(data);
  };


  useEffect(() => { fetchTicket(); }, [id]);
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [ticket?.messages]);

  useEffect(() => {
    if ((viewType === 'staff' || viewType === 'admin') && user && id) {
      joinTicket(id, user);

      const socket = getSocket();
      const handleViewersUpdate = (data) => {
        if (data.ticketId === id) {
          setViewers(data.viewers.filter(v => v._id !== user._id));
        }
      };

      if (socket) {
        socket.on('ticket_viewers_update', handleViewersUpdate);
      }

      return () => {
        if (socket) {
          socket.off('ticket_viewers_update', handleViewersUpdate);
        }
        leaveTicket(id);
      };
    }
  }, [id, user, viewType]);

  const [selectedFiles, setSelectedFiles] = useState([]);
  const fileInputRef = useRef(null);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() && selectedFiles.length === 0) return;
    setSending(true);
    
    const formData = new FormData();
    formData.append('content', newMessage);
    selectedFiles.forEach(file => {
      formData.append('attachments', file);
    });

    try {
      await addMessage(id, formData);
      setNewMessage('');
      setSelectedFiles([]);
      fetchTicket();
    } catch { 
      toast.error('Failed to send message'); 
    } finally { 
      setSending(false); 
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + selectedFiles.length > 5) {
      toast.error('You can only upload up to 5 files');
      return;
    }
    setSelectedFiles([...selectedFiles, ...files]);
  };

  const removeFile = (index) => {
    setSelectedFiles(selectedFiles.filter((_, i) => i !== index));
  };

  const handleStatusUpdate = async (newStatus) => {
    try {
      await updateComplaintStatus(id, newStatus);
      toast.success(`Status updated to ${newStatus}`);
      fetchTicket();
    } catch { toast.error('Failed to update status'); }
  };

  const handleRate = async () => {
    if (rating === 0) return toast.error('Please select a rating');
    try {
      await rateComplaint(id, { rating, feedback });
      toast.success('Thank you for your feedback!');
      fetchTicket();
    } catch {
      toast.error('Failed to submit rating');
    }
  };

  if (!ticket) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-gov-mid border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-fade-in rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-white">
      {/* ── Header ── */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-slate-200 bg-white shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-base font-bold text-slate-900 font-mono">{ticket.complaintId}</span>
              <span className={`badge badge-${ticket.status.toLowerCase().replace(' ', '-')}`}>
                {ticket.status}
              </span>
            </div>
            <p className="text-sm text-slate-500 truncate max-w-[220px] sm:max-w-lg mt-0.5">
              {ticket.subject}
            </p>
            {ticket.assignedTo && (
              <p className="text-[10px] font-bold text-gov-primary mt-1 flex items-center gap-1">
                <CheckCircle2 size={10} />
                HANDLING BY: <span className="uppercase">{ticket.assignedTo.name || ticket.assignedTo}</span>
              </p>
            )}
          </div>
        </div>

        {(viewType === 'staff' || viewType === 'admin') && (
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest hidden sm:inline">Set Status:</span>
            <select
              className="input h-9 text-xs py-0 w-auto border-gov-mid focus:ring-gov-mid bg-gov-light/30 font-bold text-gov-primary"
              value={ticket.status}
              onChange={(e) => handleStatusUpdate(e.target.value)}
            >
              <option value="Open">Open</option>
              <option value="Review">Review</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        )}
      </div>

      {/* ── Viewers Banner ── */}
      {viewers.length > 0 && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 flex items-center justify-center gap-2 shrink-0 animate-fade-in">
          <AlertCircle size={16} className="text-amber-500" />
          <span className="text-sm text-amber-700 font-medium">
            This ticket is currently being viewed by: <span className="font-bold">{viewers.map(v => v.name).join(', ')}</span>
          </span>
        </div>
      )}

      {/* ── Visual Stepper (Progress Bar) ── */}
      <div className="bg-white border-b border-slate-100 px-6 py-4 hidden sm:block shrink-0">
        <div className="max-w-2xl mx-auto relative flex justify-between">
          {/* Track Line */}
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-100 -translate-y-1/2" />
          
          {[
            { id: 'Open',        label: 'Submitted',   color: 'emerald' },
            { id: 'In Progress', label: 'In Progress', color: 'amber' },
            { id: 'Resolved',    label: 'Resolved',    color: 'indigo' }
          ].map((step, idx) => {
            const statusOrder = { 'Open': 0, 'Review': 1, 'In Progress': 2, 'Resolved': 3, 'Closed': 3 };
            const currentOrder = statusOrder[ticket.status] || 0;
            const isActive = idx <= (currentOrder === 1 ? 0 : (currentOrder === 2 ? 1 : (currentOrder === 3 ? 2 : 0)));
            const isCompleted = idx < (currentOrder === 1 ? 0 : (currentOrder === 2 ? 1 : (currentOrder === 3 ? 2 : 0)));
            
            return (
              <div key={idx} className="relative z-10 flex flex-col items-center gap-1.5">
                <div className={`
                  w-7 h-7 rounded-full flex items-center justify-center border-[3px] transition-all duration-500
                  ${isActive ? `bg-white border-${step.color}-500 shadow-md shadow-${step.color}-100` : 'bg-white border-slate-100 text-slate-300'}
                `}>
                  {isCompleted ? (
                    <CheckCircle2 size={14} className={`text-${step.color}-500`} />
                  ) : (
                    <span className={`text-[10px] font-black ${isActive ? `text-${step.color}-600` : ''}`}>{idx + 1}</span>
                  )}
                </div>
                <div className="text-center">
                  <p className={`text-[9px] font-black uppercase tracking-widest ${isActive ? 'text-slate-800' : 'text-slate-400'}`}>
                    {step.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Body ── */}
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col min-w-0 bg-slate-50">
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            {/* Original Complaint Content */}
            <div className="flex justify-start">
              <div className="max-w-[90%] sm:max-w-[75%] bg-white border border-slate-200 p-5 rounded-2xl rounded-tl-none shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2 py-0.5 bg-gov-light text-gov-primary rounded text-[10px] font-bold uppercase tracking-wider">
                    {ticket.department}
                  </span>
                  <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[10px] font-medium">
                    {ticket.subDepartment}
                  </span>
                </div>
                <h4 className="font-bold text-slate-900 mb-2">{ticket.subject}</h4>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">{ticket.description}</p>
                
                {/* Attachments Section */}
                {ticket.attachments?.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Original Attachments</p>
                    <div className="flex flex-wrap gap-2">
                      {ticket.attachments.map((file, i) => (
                        <a 
                          key={i} 
                          href={file.url} 
                          target="_blank" 
                          rel="noreferrer"
                          className="flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 hover:border-gov-mid hover:text-gov-primary transition-all"
                        >
                          <Paperclip size={14} />
                          <span className="max-w-[120px] truncate">{file.name}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Conversation messages */}
            {ticket.messages.map((msg) => {
              const isMe = msg.sender?._id === user?._id || msg.sender === user?._id;
              return (
                <div key={msg._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`
                    max-w-[85%] sm:max-w-[70%] p-4 rounded-2xl shadow-sm text-sm leading-relaxed
                    ${isMe
                      ? 'bg-gov-primary text-white rounded-tr-none'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
                    }
                  `}>
                    <div className="flex items-center gap-1.5 mb-1">
                      {!isMe && (
                        <div className="h-5 w-5 rounded-full bg-slate-200 flex items-center justify-center text-[8px] font-bold text-slate-600">
                          {msg.sender?.name?.charAt(0) || 'S'}
                        </div>
                      )}
                      <span className={`text-xs font-bold ${isMe ? 'text-emerald-200' : 'text-slate-700'}`}>
                        {msg.sender?.name || (isMe ? user.name : (msg.sender?.role === 'student' ? 'Student' : 'Team Member'))}
                      </span>
                      <span className={`text-[10px] ${isMe ? 'text-emerald-300' : 'text-slate-400'}`}>
                        · {formatDistanceToNow(new Date(msg.timestamp))} ago
                      </span>
                    </div>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    
                    {/* Message Attachments */}
                    {msg.attachments?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {msg.attachments.map((file, i) => (
                          <a 
                            key={i} 
                            href={file.url} 
                            target="_blank" 
                            rel="noreferrer"
                            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-[11px] transition-all ${
                              isMe 
                              ? 'bg-white/10 border-white/20 text-white hover:bg-white/20' 
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-gov-mid hover:text-gov-primary'
                            }`}
                          >
                            <Paperclip size={13} />
                            <span className="max-w-[150px] truncate">{file.name}</span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={chatEndRef} />
          </div>

          {/* Rating Section (For Student when Resolved) */}
          {viewType === 'student' && (ticket.status === 'Resolved' || ticket.status === 'Closed') && !ticket.rating && (
            <div className="mx-4 sm:mx-6 mb-4 p-5 bg-emerald-50 border border-emerald-200 rounded-2xl animate-scale-in">
              <h4 className="text-sm font-black text-emerald-800 mb-1 flex items-center gap-2">
                <Star className="fill-emerald-500 text-emerald-500" size={16} />
                Rate your Experience
              </h4>
              <p className="text-xs text-emerald-600 mb-4">Please rate how our team handled your complaint.</p>
              
              <div className="flex items-center gap-2 mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    className="transition-transform hover:scale-110 active:scale-95"
                  >
                    <Star 
                      size={28} 
                      className={`${
                        star <= (hoverRating || rating) 
                        ? 'fill-amber-400 text-amber-400' 
                        : 'text-slate-300'
                      } transition-colors`} 
                    />
                  </button>
                ))}
              </div>

              <textarea
                className="input text-xs min-h-[60px] bg-white border-emerald-200 mb-3"
                placeholder="Any additional feedback? (Optional)"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
              />

              <button
                onClick={handleRate}
                className="w-full py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition shadow-lg shadow-emerald-200"
              >
                Submit Rating
              </button>
            </div>
          )}

          {/* Show Saved Rating */}
          {(ticket.rating > 0) && (
            <div className="mx-4 sm:mx-6 mb-4 p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Your Rating</p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={14} className={star <= ticket.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'} />
                  ))}
                </div>
              </div>
              {ticket.feedback && (
                <div className="flex-1 ml-6 pl-6 border-l border-slate-200">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Feedback</p>
                  <p className="text-xs text-slate-600 italic font-medium">"{ticket.feedback}"</p>
                </div>
              )}
            </div>
          )}

          {/* Message Input */}
          <div className="p-4 bg-white border-t border-slate-200 shrink-0">
            {ticket.status === 'Closed' && viewType === 'student' ? (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
                <p className="text-slate-500 text-sm font-medium italic">This complaint is closed. Please create a new complaint for further assistance.</p>
              </div>
            ) : (
              <form onSubmit={handleSend} className="space-y-3">
                {/* File Previews */}
                {selectedFiles.length > 0 && (
                  <div className="flex flex-wrap gap-2 pb-2">
                    {selectedFiles.map((file, index) => (
                      <div key={index} className="flex items-center gap-2 px-3 py-1.5 bg-gov-light text-gov-primary rounded-lg text-xs font-bold animate-fade-in border border-gov-mid/30">
                        <Paperclip size={14} />
                        <span className="max-w-[150px] truncate">{file.name}</span>
                        <button type="button" onClick={() => removeFile(index)} className="hover:text-red-500 transition-colors">
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="relative">
                  <textarea
                    rows={1}
                    placeholder="Type your message… (Enter to send)"
                    className="w-full bg-slate-100 rounded-xl py-3 pl-4 pr-24 outline-none text-sm resize-none
                                focus:ring-2 focus:ring-gov-mid/30 transition-all"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(e); }
                    }}
                  />
                  <input 
                    type="file" 
                    multiple 
                    hidden 
                    ref={fileInputRef} 
                    onChange={handleFileChange}
                    accept="image/*,.pdf,.doc,.docx"
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    <button 
                      type="button" 
                      onClick={() => fileInputRef.current?.click()}
                      className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      <Paperclip size={17} />
                    </button>
                    <button
                      type="submit"
                      disabled={(!newMessage.trim() && selectedFiles.length === 0) || sending}
                      className="p-2 bg-gov-primary text-white rounded-lg hover:bg-gov-dark disabled:opacity-40 transition-colors shadow-sm"
                    >
                      {sending ? <div className="w-4.5 h-4.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Send size={17} />}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Info Panel (Desktop) */}
        <div className="hidden lg:flex flex-col w-72 border-l border-slate-200 bg-white overflow-y-auto shrink-0">
          {/* Green accent top */}
          <div className="h-1 w-full bg-gradient-to-r from-gov-dark via-gov-mid to-gov-accent shrink-0" />

          <div className="p-5 space-y-7">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Ticket Info</p>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-gov-light flex items-center justify-center text-gov-primary font-bold text-sm">
                    {ticket.user?.name?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{ticket.user?.name}</p>
                    <p className="text-xs text-slate-500">Roll No: {ticket.user?.rollNo}</p>
                  </div>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 mb-0.5">Created On</p>
                  <p className="text-sm font-medium text-slate-800">{new Date(ticket.createdAt).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 mb-0.5">Department</p>
                  <p className="text-sm font-medium text-slate-800">{ticket.department} → {ticket.subDepartment}</p>
                </div>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Guidelines</p>
              <div className="space-y-3">
                {[
                  { icon: CheckCircle2, color: 'text-gov-mid', text: 'Be clear and concise in your messages.' },
                  { icon: CheckCircle2, color: 'text-gov-mid', text: 'Attach screenshots if applicable.' },
                  { icon: AlertCircle,  color: 'text-amber-500', text: 'Response time: 24–48 hours.' },
                ].map(({ icon: Icon, color, text }, i) => (
                  <div key={i} className="flex gap-2.5">
                    <Icon size={15} className={`${color} shrink-0 mt-0.5`} />
                    <p className="text-xs text-slate-500 leading-relaxed">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketDetail;
