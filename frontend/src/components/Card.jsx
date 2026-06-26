import "./Card.css";

export default function Card({ children, clickable = false, onClick, className = "", ...rest }) {
  return (
    <div
      className={`card ${clickable ? "card-clickable" : ""} ${className}`}
      onClick={onClick}
      {...rest}
    >
      {children}
    </div>
  );
}
