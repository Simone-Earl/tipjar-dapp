export default function EventLog({ tips, onRefresh }) {
  // Reverse the tips so the newest ones are at the top, and grab the last 10
  const recentTips = tips ? [...tips].reverse().slice(0, 10) : [];

  return (
    <div className='card'>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ fontWeight: 700, fontSize: '1rem' }}>
          Recent Tips
        </h2>
        <button className='btn-secondary' style={{ fontSize: '.75rem', padding: '.3rem .75rem' }} onClick={onRefresh}>
          Refresh
        </button>
      </div>

      {recentTips.length === 0 ? (
        <p style={{ color: 'var(--text2)', fontSize: '.85rem', textAlign: 'center', padding: '2rem 0' }}>
          No tips yet. Be the first to support the creator!
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {recentTips.map((t, i) => (
            <div key={i} style={{
              display: 'flex', flexDirection: 'column', padding: '.75rem',
              background: 'var(--bg3)', borderRadius: 6, gap: '.3rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontWeight: 700, color: 'var(--accent)', fontSize: '0.95rem' }}>
                  {t.name || 'Anonymous'} tipped {t.amount ? (Number(t.amount) / 1e18).toString() : '0'} ETH
                </span>
                <span style={{ color: 'var(--green)', fontSize: '.72rem', fontWeight: 600 }}>
                  ✓ Confirmed
                </span>
              </div>
              
              {t.message && (
                <div style={{ fontStyle: 'italic', fontSize: '0.85rem', color: 'var(--text)', margin: '0.2rem 0' }}>
                  "{t.message}"
                </div>
              )}
              
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.2rem' }}>
                <span className='mono' style={{ fontSize: '.7rem', color: 'var(--text2)' }}>
                  From: {t.tipper ? `${t.tipper.slice(0,8)}...${t.tipper.slice(-6)}` : 'Unknown'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}