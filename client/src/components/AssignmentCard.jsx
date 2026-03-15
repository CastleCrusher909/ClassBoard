import React from "react";
import { Link } from "react-router-dom";

export default function AssignmentCard({ assignment }) {
  return (
    <Link
      to={`/assignments/${assignment.id}`}
      className="rounded-3xl bg-white/80 shadow-card p-6 flex flex-col gap-3 hover:border-coral border border-transparent transition"
    >
      <h3 className="font-display text-xl text-ink">{assignment.title}</h3>
      <p className="text-xs uppercase tracking-[0.2em] text-ink/50">Due {new Date(assignment.due_date).toLocaleDateString()}</p>
      <p className="text-sm text-ink/70">{assignment.description || "No description yet."}</p>
    </Link>
  );
}
