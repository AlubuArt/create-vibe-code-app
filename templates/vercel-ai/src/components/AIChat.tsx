'use client';

import { useChat } from 'ai/react';

const AIChat: React.FC = () => {
  const { messages, input, handleInputChange, handleSubmit, isLoading } =
    useChat();

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">AI Chat Demo</h2>

      <div className="h-96 overflow-y-auto mb-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
        {messages.length === 0 ? (
          <div className="text-gray-500 text-center py-8">
            Start a conversation with AI! Ask me anything.
          </div>
        ) : (
          messages.map(m => (
            <div
              key={m.id}
              className={`mb-4 ${m.role === 'user' ? 'text-right' : 'text-left'}`}
            >
              <div
                className={`inline-block p-3 rounded-lg max-w-xs sm:max-w-md ${
                  m.role === 'user'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-900'
                }`}
              >
                <div className="font-medium text-sm mb-1">
                  {m.role === 'user' ? 'You' : 'AI'}
                </div>
                <div className="whitespace-pre-wrap">{m.content}</div>
              </div>
            </div>
          ))
        )}
        {isLoading && (
          <div className="text-left mb-4">
            <div className="inline-block p-3 rounded-lg bg-gray-200 text-gray-900">
              <div className="font-medium text-sm mb-1">AI</div>
              <div className="flex items-center">
                <div className="animate-pulse">Thinking...</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          value={input}
          placeholder="Type your message..."
          onChange={handleInputChange}
          disabled={isLoading}
        />
        <button
          type="submit"
          className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isLoading || !input.trim()}
        >
          Send
        </button>
      </form>

      <div className="mt-4 text-sm text-gray-600">
        <p>
          💡 <strong>Note:</strong> Make sure to set your{' '}
          <code>OPENAI_API_KEY</code> environment variable.
        </p>
      </div>
    </div>
  );
};

export default AIChat;
