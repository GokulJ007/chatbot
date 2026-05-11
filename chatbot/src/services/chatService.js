/**
 * Chat API Service
 * Handles all API calls for chat functionality
 */

const API_BASE_URL = "http://localhost:8000";

export const chatService = {
  /**
   * Create a new chat session
   */
  createChat: async (title = "Untitled Chat") => {
    try {
      const response = await fetch(`${API_BASE_URL}/chat/new`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || "Failed to create chat");
      }

      return await response.json();
    } catch (error) {
      console.error("Error creating chat:", error);
      throw error;
    }
  },

  /**
   * Get all chats for the current user
   */
  getChats: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/chat/list`, {
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || "Failed to fetch chats");
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching chats:", error);
      throw error;
    }
  },

  /**
   * Get a specific chat with all its messages
   */
  getChat: async (chatId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/chat/${chatId}`, {
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || "Failed to fetch chat");
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching chat:", error);
      throw error;
    }
  },

  /**
   * Send a message and get AI response
   */
  sendMessage: async (chatId, content) => {
    try {
      const response = await fetch(`${API_BASE_URL}/chat/${chatId}/send`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ role: "user", content }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || "Failed to send message");
      }

      return await response.json();
    } catch (error) {
      console.error("Error sending message:", error);
      throw error;
    }
  },

  /**
   * Delete a chat
   */
  deleteChat: async (chatId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/chat/${chatId}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || "Failed to delete chat");
      }

      return await response.json();
    } catch (error) {
      console.error("Error deleting chat:", error);
      throw error;
    }
  },
};
