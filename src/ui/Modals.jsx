import { useGame } from '../store/useGame';
import { Button } from './Button';

function Modal({ title, children }) {
  const setModal = useGame((s) => s.setModal);
  return (
    <div className="screen center dim" onClick={() => setModal(null)}>
      <div className="panel" onClick={(e) => e.stopPropagation()}>
        <h2>{title}</h2>
        {children}
        <div className="stack"><Button variant="primary" onClick={() => setModal(null)}>Got it</Button></div>
      </div>
    </div>
  );
}

export function HelpModal() {
  return (
    <Modal title="HOW TO PLAY">
      <ul className="help">
        <li><span>◀ ▶</span> Switch lanes <em>(A / D or swipe)</em></li>
        <li><span>▲</span> Jump over <b>logs</b> <em>(W / Space)</em></li>
        <li><span>▼</span> Roll under <b>garlands</b> <em>(S)</em></li>
        <li><span>⛄</span> Dodge <b>snowmen</b> by changing lane</li>
        <li><span>🎁</span> Collect gifts for bonus points</li>
      </ul>
    </Modal>
  );
}

export function SettingsModal() {
  const { quality, setQuality, muted, toggleMute } = useGame();
  return (
    <Modal title="SETTINGS">
      <div className="setting"><label>Graphics</label>
        <div className="seg">
          {['low', 'medium', 'high'].map((q) => (
            <button key={q} className={q === quality ? 'on' : ''} onClick={() => setQuality(q)}>{q}</button>
          ))}
        </div>
      </div>
      <div className="setting"><label>Sound</label>
        <div className="seg">
          <button className={!muted ? 'on' : ''} onClick={() => muted && toggleMute()}>on</button>
          <button className={muted ? 'on' : ''} onClick={() => !muted && toggleMute()}>off</button>
        </div>
      </div>
    </Modal>
  );
}
