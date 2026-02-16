import { useState, useEffect } from 'react';
import { useSocket } from './hooks/useSocket';
import { ThemeProvider } from './hooks/useTheme.jsx';
import { ToastProvider } from './hooks/useToast.jsx';
import LoginModal from './components/LoginModal';
import ChatRoom from './components/ChatRoom';
import './App.css';

function App() {
  const { connect, joinChat, currentUser } = useSocket();
  const [hasJoined, setHasJoined] = useState(false);

  useEffect(() => {
    // Check if user has a saved nickname
    const savedNickname = localStorage.getItem('tele_nickname');
    if (savedNickname && !hasJoined) {
      handleJoin(savedNickname);
    }
  }, []);

  const handleJoin = (nickname) => {
    connect();
    joinChat(nickname);
    setHasJoined(true);
  };

  return (
    <ThemeProvider>
      <ToastProvider>
        {(!hasJoined || !currentUser) ? (
          <LoginModal onJoin={handleJoin} />
        ) : (
          <ChatRoom />
        )}
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
