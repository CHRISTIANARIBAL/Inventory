export default function ServerBanner({ error, onRetry }) {
  const message =
    error?.status === 0
      ? "Can't reach the inventory server. Check that Django is running on port 8000, then reload."
      : `The inventory server returned an error: ${error?.message ?? "unknown error"}.`;
  return (
    <div
      role="alert"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        padding: "12px 16px",
        marginBottom: 16,
        borderRadius: "var(--r-panel)",
        background: "var(--low-bg)",
        color: "var(--ink)",
        border: "1px solid var(--line)",
      }}
    >
      <span>{message}</span>
      <button type="button" className="btn btn-quiet" onClick={onRetry}>
        Retry
      </button>
    </div>
  );
}
