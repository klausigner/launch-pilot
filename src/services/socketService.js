import { io } from "socket.io-client";
import { useQueryClient } from "@tanstack/react-query";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:8000";

let socket = null;

/**
 * Initialize Socket.IO connection with JWT authentication
 * @returns {object} Socket instance
 */
export const initializeSocket = () => {
  if (socket?.connected) {
    return socket;
  }

  const token = localStorage.getItem("accessToken");

  if (!token) {
    console.warn(
      "No access token found. Socket.IO connection requires authentication."
    );
    return null;
  }

  socket = io(SOCKET_URL, {
    auth: {
      token: token,
    },
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
  });

  // Connection event handlers
  socket.on("connect", () => {
    console.log("Socket.IO connected:", socket.id);
  });

  socket.on("disconnect", (reason) => {
    console.log("Socket.IO disconnected:", reason);
  });

  socket.on("connect_error", (error) => {
    console.error("Socket.IO connection error:", error.message);
  });

  socket.on("reconnect", (attemptNumber) => {
    console.log("Socket.IO reconnected after", attemptNumber, "attempts");
  });

  socket.on("reconnect_error", (error) => {
    console.error("Socket.IO reconnection error:", error.message);
  });

  socket.on("reconnect_failed", () => {
    console.error("Socket.IO reconnection failed");
  });

  return socket;
};

/**
 * Get Socket.IO instance
 * @returns {object} Socket instance or null
 */
export const getSocket = () => {
  if (!socket) {
    return initializeSocket();
  }
  return socket;
};

/**
 * Disconnect Socket.IO
 */
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    console.log("Socket.IO disconnected");
  }
};

/**
 * Join a launch room
 * @param {string} launchId - Launch ID
 */
export const joinLaunchRoom = (launchId) => {
  const socketInstance = getSocket();
  if (socketInstance && launchId) {
    socketInstance.emit("join:launch", launchId);
    console.log(`Joined launch room: launch-${launchId}`);
  }
};

/**
 * Leave a launch room
 * @param {string} launchId - Launch ID
 */
export const leaveLaunchRoom = (launchId) => {
  const socketInstance = getSocket();
  if (socketInstance && launchId) {
    socketInstance.emit("leave:launch", launchId);
    console.log(`Left launch room: launch-${launchId}`);
  }
};

/**
 * Setup real-time task event listeners
 * @param {string} launchId - Launch ID
 * @param {object} queryClient - TanStack Query client instance
 */
export const setupTaskListeners = (launchId, queryClient) => {
  const socketInstance = getSocket();
  if (!socketInstance || !launchId || !queryClient) {
    return () => {}; // Return cleanup function
  }

  // Wait for socket to be connected
  if (!socketInstance.connected) {
    socketInstance.once("connect", () => {
      setupTaskListeners(launchId, queryClient);
    });
    return () => {};
  }

  // Task created event
  const handleTaskCreated = (task) => {
    console.log("Task created:", task);
    // Invalidate tasks query to refetch
    queryClient.invalidateQueries({
      queryKey: ["tasks", launchId],
    });
  };

  // Task updated event
  const handleTaskUpdated = (task) => {
    console.log("Task updated:", task);
    // Update cache optimistically
    queryClient.setQueryData(["tasks", launchId], (old) => {
      if (!Array.isArray(old)) return old;
      return old.map((t) =>
        t._id === task._id || t.id === task._id ? task : t
      );
    });
  };

  // Task deleted event
  const handleTaskDeleted = (task) => {
    console.log("Task deleted:", task);
    // Remove from cache
    queryClient.setQueryData(["tasks", launchId], (old) => {
      if (!Array.isArray(old)) return old;
      return old.filter(
        (t) => t._id !== task._id && t.id !== task._id && t._id !== task.id
      );
    });
  };

  // Comment added event
  const handleCommentAdded = ({ taskId, comment }) => {
    console.log("Comment added to task:", taskId, comment);
    // Invalidate tasks query to refetch with new comment
    queryClient.invalidateQueries({
      queryKey: ["tasks", launchId],
    });
  };

  // Launch updated event
  const handleLaunchUpdated = (data) => {
    console.log("Launch updated:", data);
    // Invalidate launch detail query
    queryClient.invalidateQueries({
      queryKey: ["launches", launchId],
    });
  };

  // Register event listeners
  socketInstance.on("task:created", handleTaskCreated);
  socketInstance.on("task:updated", handleTaskUpdated);
  socketInstance.on("task:deleted", handleTaskDeleted);
  socketInstance.on("comment:added", handleCommentAdded);
  socketInstance.on("launch:updated", handleLaunchUpdated);

  // Return cleanup function
  return () => {
    socketInstance.off("task:created", handleTaskCreated);
    socketInstance.off("task:updated", handleTaskUpdated);
    socketInstance.off("task:deleted", handleTaskDeleted);
    socketInstance.off("comment:added", handleCommentAdded);
    socketInstance.off("launch:updated", handleLaunchUpdated);
  };
};

export default {
  initializeSocket,
  getSocket,
  disconnectSocket,
  joinLaunchRoom,
  leaveLaunchRoom,
  setupTaskListeners,
};
