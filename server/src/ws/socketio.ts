import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';

export function setupSocketIO(server: HTTPServer) {
  const io = new SocketIOServer(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log('User connected via Socket.IO:', socket.id);

    socket.on('join_room', (room) => {
      // Leave all existing rooms except the private one (socket.id)
      socket.rooms.forEach(existingRoom => {
        if (existingRoom !== socket.id) {
          socket.leave(existingRoom);
        }
      });

      socket.join(room);
      console.log(`User ${socket.id} joined room: ${room}`);
      socket.to(room).emit('user_joined', { userId: socket.id });
    });

    socket.on('send_message', (data) => {
      const { room, message } = data;
      io.to(room).emit('receive_message', {
        userId: socket.id,
        room, // Include room in payload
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
