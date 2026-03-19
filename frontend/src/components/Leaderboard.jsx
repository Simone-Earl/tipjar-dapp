export default function Leaderboard({ tips }) {
  // Sort tips by highest amount and grab the top 3
  const topTips = [...(tips || [])]
    .sort((a, b) => Number(b.amount) - Number(a.amount))
    .slice(0, 3);

  return (
    <div className='card' style={{ marginBottom: '1.5rem' }}>
      <h2 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '1rem', color: 'var(--accent)' }}>
        🏆 Top Supporters
      </h2>
      
      {topTips.length === 0 ? (
        <p style={{ color: 'var(--text2)', fontSize: '.85rem' }}>No tips yet to rank!</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {topTips.map((t, i) => (
            <div key={i} style={{ 
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
              padding: '.6rem .8rem', background: 'var(--bg3)', borderRadius: 8 
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '.6rem' }}>
                <span style={{ fontSize: '1.2rem' }}>
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'}
                </span>
                <span style={{ fontWeight: 600, color: 'var(--text)' }}>
                  {t.name || 'Anonymous'}
                </span>
              </div>
              <span style={{ color: 'var(--accent)', fontWeight: 700, fontFamily: 'var(--mono)' }}>
                {(Number(t.amount) / 1e18).toString()} ETH
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}