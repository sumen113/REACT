// Header row for Games, Apps, Movies and Settings: title on the left,
// optional search bar in the middle, count on the right.
export default function PageHead({ title, icon, note, noteIcon = "fa-solid fa-hashtag", children }) {
  return (
    <div className={`page-head ${children ? "" : "solo"}`}>
      <h1 className="page-title">
        {icon && <i className={icon}></i>}
        {title}
      </h1>
      {children && <div className="page-mid">{children}</div>}
      {note && (
        <span className="chip glass page-count">
          <i className={noteIcon}></i>
          {note}
        </span>
      )}
    </div>
  );
}
