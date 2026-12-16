import { Component } from 'react';

/** If something breaks, show a friendly message with Reload instead of a blank white page. */
export default class CrashScreen extends Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { console.error(error); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 420, margin: '28vh auto 0', padding: '0 24px', textAlign: 'center', color: '#2b2420' }}>
        <p style={{ fontSize: 20, fontWeight: 700, margin: '0 0 8px' }}>Something went wrong</p>
        <p style={{ margin: '0 0 18px', color: '#6b625b' }}>Please tap Reload. If it happens again, show this screen to the clinic.</p>
        <button type="button" onClick={() => location.replace(`${location.pathname}?v=${Date.now()}`)}
          style={{ font: 'inherit', fontWeight: 700, border: 0, borderRadius: 99, padding: '12px 28px', background: '#A2532E', color: '#fff' }}>Reload</button>
        <p style={{ marginTop: 22, fontSize: 12, color: '#9a918a', wordBreak: 'break-word' }}>{String(this.state.error?.message || this.state.error).slice(0, 200)}</p>
      </div>
    );
  }
}
