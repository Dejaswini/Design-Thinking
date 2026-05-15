export default function TriageAlert({ alert }) {
  return (
    <div className={`triage-alert ${alert.type}`}>
      <div className="alert-icon">{alert.type === 'red' ? '🔴' : '🟡'}</div>
      <div className="alert-content">
        <h4>{alert.title}</h4>
        <p>{alert.details}</p>
      </div>
    </div>
  );
}
