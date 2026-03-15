import React, { useMemo, useState } from "react";
import MarkdownIt from "markdown-it";

const md = new MarkdownIt({ linkify: true, breaks: true });

function buildTree(comments) {
  const map = new Map();
  const roots = [];
  comments.forEach((comment) => {
    map.set(comment.id, { ...comment, children: [] });
  });
  map.forEach((comment) => {
    if (comment.parent_comment_id && map.has(comment.parent_comment_id)) {
      map.get(comment.parent_comment_id).children.push(comment);
    } else {
      roots.push(comment);
    }
  });
  return roots;
}

function CommentNode({ comment, depth, onReply, onUpvote }) {
  const [showReply, setShowReply] = useState(false);
  const [text, setText] = useState("");

  return (
    <div className={`border-l-2 border-ink/10 pl-4 ${depth > 0 ? "mt-4" : ""}`}>
      <div className="rounded-2xl bg-white/80 p-4 shadow-card">
        <div className="flex items-center justify-between">
          <p className="text-xs text-ink/60">{comment.author_name} · {new Date(comment.created_at).toLocaleString()}</p>
          <button
            type="button"
            onClick={() => onUpvote(comment)}
            className="rounded-full border border-tide/30 px-3 py-1 text-xs text-tide hover:border-tide"
          >
            ▲ {comment.score || 0}
          </button>
        </div>
        <div
          className="prose prose-sm max-w-none mt-2"
          dangerouslySetInnerHTML={{ __html: md.render(comment.body) }}
        />
        <button
          type="button"
          onClick={() => setShowReply(!showReply)}
          className="text-xs text-coral hover:underline mt-2"
        >
          Reply
        </button>
        {showReply && (
          <div className="mt-3 flex flex-col gap-2">
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              className="min-h-[80px] rounded-2xl border border-ink/10 p-3 text-sm"
              placeholder="Write a reply..."
            />
            <button
              type="button"
              onClick={() => {
                onReply(comment, text);
                setText("");
                setShowReply(false);
              }}
              className="self-start rounded-full bg-tide px-4 py-2 text-xs text-white"
            >
              Post reply
            </button>
          </div>
        )}
      </div>
      {comment.children.map((child) => (
        <CommentNode
          key={child.id}
          comment={child}
          depth={depth + 1}
          onReply={onReply}
          onUpvote={onUpvote}
        />
      ))}
    </div>
  );
}

export default function CommentThread({ comments, onReply, onUpvote }) {
  const tree = useMemo(() => buildTree(comments), [comments]);

  if (!comments.length) {
    return <p className="text-sm text-ink/60">No comments yet. Start the thread.</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      {tree.map((comment) => (
        <CommentNode
          key={comment.id}
          comment={comment}
          depth={0}
          onReply={onReply}
          onUpvote={onUpvote}
        />
      ))}
    </div>
  );
}
