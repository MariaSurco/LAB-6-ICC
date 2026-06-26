import "./Button.css";

export default function Button({
  children,
  variant = "primary",
  type = "button",
  onClick,
  disabled = false,
  fullWidth = false,
  icon = null,
  ariaLabel,
  ...rest
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`btn btn-${variant} ${fullWidth ? "btn-full" : ""}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
