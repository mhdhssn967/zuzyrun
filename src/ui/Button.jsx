import { sfx } from '../audio/sfx';

export function Button({ variant = 'glass', size, icon, children, onClick, ...rest }) {
  return (
    <button className={`btn btn-${variant}${size === 'lg' ? ' btn-lg' : ''}`} onClick={(e) => { sfx.click(); onClick?.(e); }} {...rest}>
      {icon && <span className="btn-ico">{icon}</span>}
      <span>{children}</span>
    </button>
  );
}

export function IconButton({ children, onClick, ...rest }) {
  return <button className="icon-btn" onClick={(e) => { sfx.click(); onClick?.(e); }} {...rest}>{children}</button>;
}
