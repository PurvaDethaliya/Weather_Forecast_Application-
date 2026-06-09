import React from 'react';

export const UnitToggle = ({ isCelsius, onToggle }) => {
  return (
    <div style={{ display: 'flex', gap: '2px', background: 'var(--glass-bg)', borderRadius: '30px', padding: '2px', border: '1px solid var(--glass-border)', boxShadow: 'var(--glass-shadow)' }}>
      <button
        className={`btn-pill ${isCelsius ? 'active' : ''}`}
        onClick={() => !isCelsius && onToggle()}
        style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', minWidth: '36px', justifyContent: 'center' }}
      >
        °C
      </button>
      <button
        className={`btn-pill ${!isCelsius ? 'active' : ''}`}
        onClick={() => isCelsius && onToggle()}
        style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem', minWidth: '36px', justifyContent: 'center' }}
      >
        °F
      </button>
    </div>
  );
};

export default UnitToggle;
