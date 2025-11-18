import { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './Authcontext';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const { user, isAuthenticated } = useAuth();

  // Mock socket connection for demo purposes
  useEffect(() => {
    if (isAuthenticated && user) {
      // Simulate socket connection
      const mockSocket = {
        emit: (event, data) => {
          console.log('Socket emit:', event, data);
        },
        on: (event, callback) => {
          console.log('Socket listening for:', event);
        },
        off: (event, callback) => {
          console.log('Socket stop listening for:', event);
        },
        disconnect: () => {
          console.log('Socket disconnected');
        }
      };

      setSocket(mockSocket);
      setIsConnected(true);

      // Simulate some online users
      setOnlineUsers([
        { id: 1, name: 'Guardian 1', status: 'online' },
        { id: 2, name: 'Guardian 2', status: 'online' },
        { id: 3, name: 'Emergency Support', status: 'online' }
      ]);

      return () => {
        mockSocket.disconnect();
        setSocket(null);
        setIsConnected(false);
        setOnlineUsers([]);
      };
    }
  }, [isAuthenticated, user]);

  const emitSOSAlert = (location, message) => {
    if (socket) {
      socket.emit('sos_alert', {
        userId: user?.id,
        location,
        message,
        timestamp: new Date().toISOString()
      });
    }
  };

  const emitLocationUpdate = (location) => {
    if (socket) {
      socket.emit('location_update', {
        userId: user?.id,
        location,
        timestamp: new Date().toISOString()
      });
    }
  };

  const sendMessage = (recipientId, message) => {
    if (socket) {
      socket.emit('send_message', {
        senderId: user?.id,
        recipientId,
        message,
        timestamp: new Date().toISOString()
      });
    }
  };

  const joinRoom = (roomId) => {
    if (socket) {
      socket.emit('join_room', { roomId, userId: user?.id });
    }
  };

  const leaveRoom = (roomId) => {
    if (socket) {
      socket.emit('leave_room', { roomId, userId: user?.id });
    }
  };

  const value = {
    socket,
    isConnected,
    onlineUsers,
    emitSOSAlert,
    emitLocationUpdate,
    sendMessage,
    joinRoom,
    leaveRoom
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export default SocketContext;