import { useState, useEffect } from 'react';
import { getWriteContract } from '../web3Service.js';

export default function TipCard({ tips, account, mmWeb3, isOwner, onRefresh, showToast }) {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [amount, setAmount] = useState('0.001'); 
  const [txStatus, setTxStatus] = useState(null); 
  
  // New state for live Ethereum pricing
  const [ethPrice, setEthPrice] = useState(null);

  // Fetch live ETH price from CoinGecko on load
  useEffect(() => {
    fetch('https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd,php')
      .then(res => res.json())
      .then(data => setEthPrice(data.ethereum))
      .catch(err => console.error("Failed to fetch ETH price", err));
  }, []);

  const handleTip = async () => {
    if (!account || !mmWeb3) return showToast('Connect your wallet first', 'err');
    if (!name || !message || Number(amount) <= 0) return showToast('Please fill out all fields with a valid amount', 'err');

    setTxStatus('pending');
    showToast('Tip submitted to MetaMask...', 'info');

    try {
      const contract = getWriteContract(mmWeb3);
      const valueInWei = mmWeb3.utils.toWei(amount.toString(), 'ether');

      const gasEst = await contract.methods.sendTip(name, message).estimateGas({ from: account, value: valueInWei });

      const receipt = await contract.methods.sendTip(name, message).send({
        from: account,
        value: valueInWei,
        gas: Math.ceil(Number(gasEst) * 1.2),
      });

      showToast(`Tip confirmed in block ${receipt.blockNumber}`, 'ok');
      setTxStatus('done');
      
      setName('');
      setMessage('');
      setTimeout(onRefresh, 1500);
    } catch (e) {
      const msg = e?.cause?.message || e?.message || 'Transaction failed';
      showToast(msg.slice(0, 80), 'err');
      setTxStatus('err');
    } finally {
      setTimeout(() => setTxStatus(null), 4000);
    }
  };

  // Calculate live fiat values
  const fiatValuePHP = ethPrice && amount ? (Number(amount) * ethPrice.php).toLocaleString('en-PH', { style: 'currency', currency: 'PHP' }) : '...';
  const fiatValueUSD = ethPrice && amount ? (Number(amount) * ethPrice.usd).toLocaleString('en-US', { style: 'currency', currency: 'USD' }) : '...';

  const statusBadge = txStatus && (
    <span className={`badge badge-${txStatus === 'pending' ? 'pending' : txStatus === 'done' ? 'ok' : 'err'}`}>
      {txStatus === 'pending' ? <><span className='spinner' /> Pending</> : txStatus === 'done' ? '✓ Confirmed' : '✗ Failed'}
    </span>
  );

  return (
    <div className='card'>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '.25rem' }}>Support the Creator</h1>
          <p className='mono'>Total Tips Received: {tips ? tips.length : 0}</p>
        </div>
        {statusBadge}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
        <input type="text" placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)} style={{ background: 'var(--bg3)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: 6, padding: '.6rem', outline: 'none' }} />
        <input type="text" placeholder="Leave a friendly message..." value={message} onChange={(e) => setMessage(e.target.value)} style={{ background: 'var(--bg3)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: 6, padding: '.6rem', outline: 'none' }} />
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <input type="number" placeholder="0.001" value={amount} step="0.001" onChange={(e) => setAmount(e.target.value)} style={{ flex: 1, background: 'var(--bg3)', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: 6, padding: '.6rem', outline: 'none' }} />
            <span style={{ fontWeight: 'bold' }}>ETH</span>
          </div>
          {/* Live Currency Display */}
          <div style={{ fontSize: '0.8rem', color: 'var(--text2)', paddingLeft: '0.4rem' }}>
            ≈ {fiatValuePHP} <span style={{ opacity: 0.6 }}>( {fiatValueUSD} )</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap' }}>
        <button className='btn-primary' style={{ flex: 1 }} disabled={!account || txStatus === 'pending'} onClick={handleTip}>
          {txStatus === 'pending' ? <span className='spinner'/> : '💳'} Send Tip
        </button>
        <button className='btn-secondary' disabled={txStatus === 'pending'} onClick={onRefresh}>Refresh</button>
      </div>

      {isOwner && (
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: '1.5rem', color: 'var(--text2)', fontSize: '0.85rem' }}>
          👑 You are the contract owner. Tips are sent directly to your wallet!
        </div>
      )}
    </div>
  );
}