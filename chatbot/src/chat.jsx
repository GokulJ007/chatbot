import React, { useState, useEffect, useRef } from "react";
import { chatService } from "./services/chatService";
import "./chat.css";

function Chat() {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  // Load chats on component mount
  useEffect(() => {
    const loadChats = async () => {
      try {
        setLoading(true);
        const chats = await chatService.getChats();
        setChatHistory(chats);
      } catch (err) {
        setError("Failed to load chats");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadChats();
  }, []);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;
    if (!selectedChat) {
      setError("Please select or create a chat first");
      return;
    }

    try {
      setSendingMessage(true);
      setError(null);

      // Send message to backend
      const response = await chatService.sendMessage(selectedChat, inputValue);

      // Add both user and AI messages to the display
      setMessages((prev) => [
        ...prev,
        {
          id: response.user_message.id,
          text: response.user_message.content,
          sender: "user",
          timestamp: new Date(response.user_message.created_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
        {
          id: response.ai_response.id,
          text: response.ai_response.content,
          sender: "bot",
          timestamp: new Date(response.ai_response.created_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);

      setInputValue("");

      // Update chat history to reflect the latest message
      setChatHistory((prev) =>
        prev.map((chat) =>
          chat.id === selectedChat
            ? { ...chat, updated_at: new Date().toISOString() }
            : chat
        )
      );
    } catch (err) {
      setError(err.message || "Failed to send message");
      console.error(err);
    } finally {
      setSendingMessage(false);
    }
  };

  const handleNewChat = async () => {
    try {
      setLoading(true);
      setError(null);
      const newChat = await chatService.createChat("New Chat");
      setChatHistory((prev) => [newChat, ...prev]);
      setSelectedChat(newChat.id);
      setMessages([]);
      setInputValue("");
    } catch (err) {
      setError(err.message || "Failed to create chat");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartChat = async (chatId) => {
    try {
      setLoading(true);
      setError(null);
      const chat = await chatService.getChat(chatId);
      setSelectedChat(chatId);
      // Convert messages format
      const formattedMessages = chat.messages.map((msg) => ({
        id: msg.id,
        text: msg.content,
        sender: msg.role === "user" ? "user" : "bot",
        timestamp: new Date(msg.created_at).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      }));
      setMessages(formattedMessages);
      setInputValue("");
    } catch (err) {
      setError(err.message || "Failed to load chat");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteChat = async (chatId, e) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this chat?")) return;

    try {
      await chatService.deleteChat(chatId);
      setChatHistory((prev) => prev.filter((chat) => chat.id !== chatId));
      if (selectedChat === chatId) {
        setSelectedChat(null);
        setMessages([]);
      }
    } catch (err) {
      setError(err.message || "Failed to delete chat");
      console.error(err);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="chat-container">
      {/* LEFT SIDEBAR - Chat History */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1>ChatBot</h1>
          <button className="new-chat-btn" onClick={handleNewChat} disabled={loading}>
            + New Chat
          </button>
        </div>

        <div className="chat-history">
          <h3 className="history-title">Chat History</h3>
          <div className="history-list">
            {chatHistory.length === 0 ? (
              <div className="empty-history">
                <p>No chats yet</p>
              </div>
            ) : (
              chatHistory.map((chat) => (
                <div
                  key={chat.id}
                  className={`history-item ${selectedChat === chat.id ? "active" : ""}`}
                  onClick={() => handleStartChat(chat.id)}
                >
                  <div className="history-item-title">{chat.title}</div>
                  <div className="history-item-preview">
                    {new Date(chat.updated_at).toLocaleDateString()}
                  </div>
                  <button
                    className="delete-chat-btn"
                    onClick={(e) => handleDeleteChat(chat.id, e)}
                    title="Delete chat"
                  >
                    ✕
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="user-avatar">👤</div>
            <div className="user-info">
              <div className="user-name">User</div>
              <div className="user-status">Online</div>
            </div>
          </div>
        </div>
      </aside>

      {/* RIGHT SIDE - Chat Area */}
      <main className="chat-main">
        {/* Chat Header */}
        <header className="chat-header">
          <div className="chat-header-content">
            <h2>{selectedChat ? "Chat #" + selectedChat : "Welcome to ChatBot"}</h2>
            <p className="chat-header-subtitle">
              {selectedChat ? "Continue your conversation" : "Start a new conversation"}
            </p>
          </div>
        </header>

        {/* Error Message */}
        {error && (
          <div className="error-banner">
            <span>{error}</span>
            <button onClick={() => setError(null)}>✕</button>
          </div>
        )}

        {/* Messages Display */}
        <div className="messages-container">
          {!selectedChat ? (
            <div className="empty-state">
              <div className="empty-icon">💬</div>
              <h3>No chat selected</h3>
              <p>Create a new chat or select one from the history to start</p>
            </div>
          ) : messages.length === 0 && !loading ? (
            <div className="empty-state">
              <div className="empty-icon">💬</div>
              <h3>No messages yet</h3>
              <p>Start typing below to begin your conversation</p>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`message ${message.sender === "user" ? "user-message" : "bot-message"}`}
              >
                <div className="message-content">
                  <div className="message-text">{message.text}</div>
                  <div className="message-time">{message.timestamp}</div>
                </div>
              </div>
            ))
          )}
          {sendingMessage && (
            <div className="message bot-message">
              <div className="message-content">
                <div className="message-text typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="input-container">
          <div className="input-wrapper">
            <textarea
              className="message-input"
              placeholder="Type your message here... (Shift+Enter for new line)"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={!selectedChat || sendingMessage}
              rows="3"
            />
            <button
              className="send-btn"
              onClick={handleSendMessage}
              disabled={!selectedChat || sendingMessage || !inputValue.trim()}
              title="Send message (Enter)"
            >
              {sendingMessage ? "⏳" : "➤"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Chat;