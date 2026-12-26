import '../../styles/auth.css';

export default function AuthCard({ icon, color, title, text, children }) {
  return (
    <div className="page-auth">
      <div className="card card-auth p-4 p-md-5 bg-white">
        <div className="text-center mb-4">
          <div className={`bg-${color} text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3`} style={{ width: 60, height: 60 }}>
            <i className={`fas ${icon} fs-3`} />
          </div>
          <h4 className="fw-bold text-dark">{title}</h4>
          <p className="text-muted small">{text}</p>
        </div>
        {children}
      </div>
    </div>
  );
}

export function IconInput({ id, label, icon, ...input }) {
  return (
    <>
      <label className="form-label small fw-bold text-secondary" htmlFor={id}>{label}</label>
      <div className="input-group bg-light rounded-3 overflow-hidden border">
        <span className="input-group-text bg-transparent border-0 text-muted ps-3"><i className={`fas ${icon}`} /></span>
        <input id={id} name={id} className="form-control border-0 bg-transparent shadow-none py-2" {...input} />
      </div>
    </>
  );
}
