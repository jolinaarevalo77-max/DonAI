/* Modern Chatbot - Client-side interactions */

const chat = () => document.getElementById('chat');
const input = () => document.getElementById('msg');
const sendBtn = () => document.getElementById('send');
const typing = () => document.getElementById('typing');

function formatTime() {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
}

function appendMessage(text, role) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${role === 'user' ? 'message-user' : 'message-bot'}`;

  const avatar = document.createElement('div');
  avatar.className = 'message-avatar';
  
  if (role === 'user') {
    avatar.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
  } else {
    avatar.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 9H15M9 15H15"/></svg>';
  }

  const content = document.createElement('div');
  content.className = 'message-content';

  const bubble = document.createElement('div');
  bubble.className = 'message-bubble';
  if (role === 'user') {
    bubble.classList.add('message-bubble-user');
  } else {
    bubble.classList.add('message-bubble-bot');
  }
  
  const textPara = document.createElement('p');
  textPara.textContent = text;
  bubble.appendChild(textPara);

  const time = document.createElement('div');
  time.className = 'message-time';
  time.textContent = formatTime();

  content.appendChild(bubble);
  content.appendChild(time);

  messageDiv.appendChild(avatar);
  messageDiv.appendChild(content);

  chat().appendChild(messageDiv);
  
  // Auto-scroll to bottom
  requestAnimationFrame(() => {
    chat().scrollTop = chat().scrollHeight;
  });
}

function setSending(isSending) {
  if (sendBtn()) sendBtn().disabled = isSending;
  if (typing()) typing().classList.toggle('hidden', !isSending);
}

async function sendMessage(e) {
  e.preventDefault();
  const text = input()?.value.trim();
  if (!text || !input()) return false;
  
  appendMessage(text, 'user');
  input().value = '';
  input().style.height = 'auto';
  
  setSending(true);
  
  try {
    const res = await fetch('/api/chat/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text }),
    });
    const data = await res.json();
    appendMessage(data.reply || data.error || 'Sorry, I encountered an error. Please try again.', 'bot');
  } catch (err) {
    appendMessage('Network error. Please check your connection and try again.', 'bot');
  } finally {
    setSending(false);
  }
  return false;
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  const msgInput = input();
  const sendButton = sendBtn();
  const themeToggle = document.getElementById('themeToggle');
  
  if (!msgInput || !sendButton) return;

  // Auto-resize textarea
  msgInput.addEventListener('input', function() {
    this.style.height = 'auto';
    const newHeight = Math.min(this.scrollHeight, 150);
    this.style.height = newHeight + 'px';
  });
  
  // Set initial height
  msgInput.style.height = 'auto';
  msgInput.style.height = msgInput.scrollHeight + 'px';

  // Send on Enter, Shift+Enter for newline
  msgInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendButton.click();
    }
  });

  // Theme toggle
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      document.body.classList.toggle('dark-theme');
      const isDark = document.body.classList.contains('dark-theme');
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });
    
    // Load saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      document.body.classList.add('dark-theme');
    }
  }
});




