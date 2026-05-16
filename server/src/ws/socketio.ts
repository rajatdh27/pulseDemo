import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';

export function createSocketIOHandler() {
  // We don't pass the server here yet, we'll handle the request routing manually
  const io = new SocketIOServer({
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    },
    // Prevent Socket.IO from automatically handling upgrades
    // we want to control this to avoid conflicts
    addTrailingSlash: false
  });

  io.on('connection', (socket) => {
    console.log('User connected via Socket.IO:', socket.id);

    socket.on('join_room', (room) => {
      socket.rooms.forEach(existingRoom => {
        if (existingRoom !== socket.id) socket.leave(existingRoom);
      });
      socket.join(room);
      console.log(`User ${socket.id} joined room: ${room}`);
      socket.to(room).emit('user_joined', { userId: socket.id });
    });

    socket.on('send_message', (data) => {
      const { room, message } = data;
      io.to(room).emit('receive_message', {
        userId: socket.id,
        room,
        message,
        timestamp: new Date().toLocaleTimeString()
      });
    });

    socket.on('disconnect', () => {
      console.log('User disconnected from Socket.IO:', socket.id);
    });
  });

  return io;
}
