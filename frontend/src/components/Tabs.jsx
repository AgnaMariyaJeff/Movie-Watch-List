export default function Tabs({ activeTab, onTabChange }) {
  return (
    <div className="tabs">
      <button
        type="button"
        className={`tab ${activeTab === "Unwatched" ? "tab-active" : ""}`}
        onClick={() => onTabChange("Unwatched")}
      >
        To Watch
      </button>
      <button
        type="button"
        className={`tab ${activeTab === "Watched" ? "tab-active" : ""}`}
        onClick={() => onTabChange("Watched")}
      >
        Watched
      </button>
    </div>
  );
}
