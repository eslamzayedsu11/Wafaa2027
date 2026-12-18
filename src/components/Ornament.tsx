import './Ornament.css';

interface OrnamentProps {
  className?: string;
  draw?: boolean;
  shown?: boolean;
}

export function Ornament({ className = '', draw = false, shown = true }: OrnamentProps) {
  const cls = ['orn', draw ? 'is-draw' : '', shown ? 'in' : '', className].filter(Boolean).join(' ');
  return (
    <div className={cls} aria-hidden="true">
      <span className="orn-line" />
      <span className="orn-diamond" />
      <span className="orn-line" />
    </div>
  );
}
