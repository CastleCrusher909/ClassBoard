import React from "react";
import MarkdownIt from "markdown-it";

const md = new MarkdownIt({ linkify: true, breaks: true });

export default function PostCard({ post, onUpvote, onOpen }) {
  return (
    <article className="rounded-3xl bg-white/80 shadow-card p-6 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-xl text-ink">{post.title}</h3>
          <p className="text-xs text-ink/60">{post.author_name} · {new Date(post.created_at).toLocaleString()}</p>
        </div>
        <button
          type="button"
          onClick={() => onUpvote(post)}
          className="rounded-full border border-tide/30 px-3 py-1 text-xs text-tide hover:border-tide"
        >
          ▲ {post.score || 0}
        </button>
      </div>
      <div
        className="prose prose-sm max-w-none text-ink/80"
        dangerouslySetInnerHTML={{ __html: md.render(post.body) }}
      />
      {onOpen && (
        <button
          type="button"
          onClick={() => onOpen(post)}
          className="text-sm text-coral hover:underline self-start"
        >
          View thread
        </button>
      )}
    </article>
  );
}
