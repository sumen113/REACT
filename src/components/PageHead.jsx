// Centered title block at the top of the Games and Apps pages.
export default function PageHead({ title, icon, note, children }) {
  return (
    <div className="page-head">
      <h1 className="page-title">
        {icon && <i className={icon}></i>}
        {title}
      </h1>
      {note && (
        <span className="chip glass">
          <i className="fa-solid fa-hashtag"></i>
          {note}
        </span>
      )}
      {children}
    </div>
  );
}
