// Title row at the top of the Games and Apps pages.
export default function PageHead({ title, note, children }) {
  return (
    <div className="page-head">
      <div>
        <h1 className="page-title">{title}</h1>
        {note && <p className="page-note">{note}</p>}
      </div>
      {children}
    </div>
  );
}
