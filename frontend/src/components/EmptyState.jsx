import Button from "./Button";
import "./EmptyState.css";

export default function EmptyState({ title, message, actionLabel, onAction }) {
  return (
    <div className="empty-state">
      <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
        <ellipse cx="60" cy="104" rx="36" ry="6" fill="var(--terracotta-200)" opacity="0.5" />
        <path
          d="M40 40 Q40 20 60 20 Q80 20 80 40 L78 80 Q78 96 60 96 Q42 96 42 80 Z"
          fill="var(--terracotta-300)"
        />
        <path d="M40 40 Q60 50 80 40" stroke="var(--terracotta-600)" strokeWidth="3" fill="none" />
        <path
          d="M60 20 C50 5, 30 5, 28 22 C40 22, 50 22, 60 20 Z"
          fill="var(--olive)"
        />
      </svg>
      <h3>{title}</h3>
      <p className="text-soft">{message}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="primary">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
