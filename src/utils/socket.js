import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:3200/'; // Match your backend port

let socket;

export const initSocket = (userId) => {
    if (!socket) {
        socket = io(SOCKET_URL);

        socket.on('connect', () => {
            console.log('🔌 Connected to notification server');
            if (userId) {
                socket.emit('join', userId);
            }
        });

        // Background bell sound
        const playBell = () => {
            const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'); // Standard notification bell
            audio.play().catch(e => console.log('Audio play failed:', e));
        };

        socket.on('notification', (data) => {
            console.log('🔔 New Notification:', data);
            playBell();
        });

        socket.on('staff_notification', (data) => {
            console.log('🏢 Staff Notification:', data);
            playBell();
        });
    }
    return socket;
};

export const getSocket = () => socket;

export const joinTicket = (ticketId, user) => {
    if (socket && user) {
        socket.emit('view_ticket', { ticketId, user: { _id: user._id, name: user.name } });
    }
};

export const leaveTicket = (ticketId) => {
    if (socket) {
        socket.emit('leave_ticket', { ticketId });
    }
};

export const requestActiveViews = () => {
    if (socket) {
        socket.emit('request_active_views');
    }
};
