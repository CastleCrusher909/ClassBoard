import React from "react";
import { Link } from "react-router-dom";

export default function Sidebar({ classes = [], onLogout }) {
  return (
    <aside className="glass shadow-card rounded-3xl p-6 flex flex-col gap-6">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-tide">ClassBoard</p>
        <h1 className="font-display text-2xl text-ink">Your Classes</h1>
      </div>
      <div className="flex flex-col gap-3">
        {classes.map((item) => (
          <Link
            key={item.id}
            to={`/classes/${item.id}`}
            className="rounded-2xl border border-transparent bg-white/70 px-4 py-3 hover:border-coral transition"
          >
            <p className="font-semibold text-ink">{item.name}</p>
            <p className="text-xs text-ink/60">{item.description || "No description yet"}</p>
          </Link>
        ))}
      </div>
      <button
        type="button"
        onClick={onLogout}
        className="mt-auto rounded-full border border-ink/20 px-4 py-2 text-sm hover:border-ink"
      >
        Sign out
      </button>
    </aside>
  );
}
