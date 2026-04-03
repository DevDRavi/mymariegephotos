const TABS = [
  { key: 'haldi', label: 'Haldi' },
  { key: 'mahila_sangeet', label: 'Mahila Sangeet' },
  { key: 'mehndi', label: 'Mehndi' },
  { key: 'katha_night', label: 'Katha Night' },
  { key: 'barat', label: 'Barat' },
  { key: 'bride_groom', label: 'Bride & Groom' },
  { key: 'jaimala', label: 'Jaimala' },
];

export default function Tabs({ active, onChange }) {
  return (
    <div style={styles.container}>
      {TABS.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          style={{
            ...styles.tab,
            ...(active === tab.key ? styles.activeTab : {}),
          }}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px',
    padding: '20px',
    justifyContent: 'center',
    background: '#1a1a2e',
  },
  tab: {
    padding: '10px 22px',
    border: '2px solid #c9a84c',
    borderRadius: '25px',
    background: 'transparent',
    color: '#c9a84c',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    letterSpacing: '0.5px',
    transition: 'all 0.2s ease',
  },
  activeTab: {
    background: '#c9a84c',
    color: '#1a1a2e',
  },
};
