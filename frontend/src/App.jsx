import { useState, useEffect, useCallback } from 'react';
import Header from './components/Header.jsx';
import TipCard from './components/TipCard.jsx';
import EventLog from './components/EventLog.jsx';
import Leaderboard from './components/Leaderboard.jsx';
import { tipJarContract } from './web3Service.js'; // Removed fetchEvents

export default function App() {
  const [account, setAccount] = useState(null);
  const [mmWeb3, setMmWeb3] = useState(null);
  const [owner, setOwner] = useState(null);
  const [tips, setTips] = useState([]);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg, type = 'info') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4500);
  }, []);

  const refresh = useCallback(async () => {
    try {
      // We only fetch the owner and the tips array now
      const [o, t] = await Promise.all([
        tipJarContract.methods.owner().call(),
        tipJarContract.methods.getTips().call(),
      ]);
      setOwner(o);
      setTips(t);
    } catch (e) {
      showToast('Failed to load contract data: ' + e.message, 'err');
    }
  }, [showToast]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleConnect = (acc, web3) => {
    setAccount(acc);
    setMmWeb3(web3);
    showToast('Wallet connected!', 'ok');
  };

  const isOwner = account && owner && account.toLowerCase() === owner.toLowerCase();

  return (
    <div style={{ minHeight: '100vh' }}>
      <Header account={account} onConnect={handleConnect} showToast={showToast} />
      
      <main style={{
        maxWidth: 900, margin: '0 auto', padding: '2rem 1.25rem',
        display: 'grid', gap: '1.5rem'
      }}>
        <TipCard tips={tips} account={account} mmWeb3={mmWeb3} isOwner={isOwner} onRefresh={refresh} showToast={showToast} />
        
        {/* The new Leaderboard component */}
        <Leaderboard tips={tips} />
        
        <EventLog tips={tips} onRefresh={refresh} />
      </main>

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'ok' ? '✓ ' : toast.type === 'err' ? '⚠ ' : 'ℹ '}
          {toast.msg}
        </div>
      )}
    </div>
  );
}