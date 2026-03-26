'use client';

import { useEffect, useRef, useState } from 'react';
import { useSocket } from '@/hooks/use-socket';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

interface Message {
  id: number;
  text: string;
  timestamp: string;
  socketId: string;
}

export function Chat() {
  const { socket, isConnected } = useSocket();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Listen for incoming messages
  useEffect(() => {
    if (!socket) return;

    // Load initial messages
    socket.on('load_messages', (loadedMessages: Message[]) => {
      setMessages(loadedMessages);
      console.log('[Chat] Loaded messages:', loadedMessages);
    });

    // Listen for new messages
    socket.on('receive_message', (message: Message) => {
      setMessages((prev) => [...prev, message]);
      console.log('[Chat] Received message:', message);
    });

    return () => {
      socket.off('load_messages');
      socket.off('receive_message');
    };
  }, [socket]);

  const handleSendMessage = () => {
    if (!inputValue.trim() || !socket) return;

    socket.emit('send_message', { text: inputValue });
    setInputValue('');
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto bg-white">
      {/* Header */}
      <div className="border-b p-4 bg-gray-50">
        <h1 className="text-2xl font-bold text-gray-800">Chat Room</h1>
        <p className="text-sm text-gray-600 mt-1">
          Status:{' '}
          <span
            className={`font-semibold ${
              isConnected ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </p>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-400">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((message) => (
            <Card
              key={message.id}
              className="p-3 bg-blue-50 border border-blue-200 rounded-lg"
            >
              <div className="flex justify-between items-start">
                <p className="text-gray-800 break-words">{message.text}</p>
                <span className="text-xs text-gray-500 ml-2 whitespace-nowrap">
                  {message.timestamp}
                </span>
              </div>
            </Card>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t p-4 bg-gray-50">
        <div className="flex gap-2">
          <Input
            type="text"
            placeholder="Type a message..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={!isConnected}
            className="flex-1"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!isConnected || !inputValue.trim()}
            className="px-6 bg-blue-600 hover:bg-blue-700"
          >
            Send
          </Button>
        </div>
        {!isConnected && (
          <p className="text-xs text-red-600 mt-2">
            Disconnected. Reconnecting...
          </p>
        )}
      </div>
    </div>
  );
}
