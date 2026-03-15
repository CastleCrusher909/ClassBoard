import React, { useEffect, useMemo, useState } from "react";
import { Routes, Route, Navigate, useNavigate, useParams } from "react-router-dom";
import Sidebar from "./components/Sidebar.jsx";
import PostCard from "./components/PostCard.jsx";
import CommentThread from "./components/CommentThread.jsx";
import AssignmentCard from "./components/AssignmentCard.jsx";
import { apiRequest, setToken, getToken } from "./api.js";

function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    apiRequest("/api/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  return { user, setUser, loading };
}

function AuthPage({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const submit = async () => {
    setError("");
    try {
      const payload = mode === "login" ? { email: form.email, password: form.password } : form;
      const data = await apiRequest(`/api/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setToken(data.token);
      onAuth(data.user);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="glass shadow-card rounded-3xl p-10 w-full max-w-lg fade-in">
        <h1 className="font-display text-3xl text-ink">Welcome to ClassBoard</h1>
        <p className="text-sm text-ink/60 mt-2">Join the conversation for your classes.</p>
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`rounded-full px-4 py-2 text-xs ${mode === "login" ? "bg-tide text-white" : "border border-ink/20"}`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`rounded-full px-4 py-2 text-xs ${mode === "register" ? "bg-tide text-white" : "border border-ink/20"}`}
          >
            Create account
          </button>
        </div>
        <div className="mt-6 flex flex-col gap-4">
          {mode === "register" && (
            <input
              className="rounded-2xl border border-ink/10 p-3"
              placeholder="Full name"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
          )}
          <input
            className="rounded-2xl border border-ink/10 p-3"
            placeholder="Email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
          />
          <input
            type="password"
            className="rounded-2xl border border-ink/10 p-3"
            placeholder="Password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
          />
        </div>
        {error && <p className="text-sm text-coral mt-4">{error}</p>}
        <button
          type="button"
          onClick={submit}
          className="mt-6 w-full rounded-full bg-coral text-white py-3 font-semibold"
        >
          {mode === "login" ? "Sign in" : "Create account"}
        </button>
      </div>
    </div>
  );
}

function Layout({ user, onLogout, children, classes: classesProp, setClasses: setClassesProp }) {
  const [classesState, setClassesState] = useState([]);
  const classes = classesProp || classesState;
  const setClasses = setClassesProp || setClassesState;

  useEffect(() => {
    if (classesProp) return;
    apiRequest("/api/classes")
      .then((data) => setClassesState(data.classes))
      .catch(() => setClassesState([]));
  }, [classesProp]);

  return (
    <div className="min-h-screen px-6 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8">
        <Sidebar classes={classes} onLogout={onLogout} />
        <main className="flex flex-col gap-8">{children({ classes, setClasses })}</main>
      </div>
    </div>
  );
}

function HomePage({ onLogout }) {
  const [classes, setClasses] = useState([]);
  const [joinCode, setJoinCode] = useState("");
  const [newClass, setNewClass] = useState({ name: "", description: "" });
  const [error, setError] = useState("");
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    apiRequest("/api/classes").then((data) => setClasses(data.classes));
    apiRequest("/api/notifications").then((data) => setNotifications(data.notifications));
  }, []);

  const joinClass = async () => {
    setError("");
    try {
      await apiRequest("/api/classes/join", {
        method: "POST",
        body: JSON.stringify({ classCode: joinCode.trim().toUpperCase() }),
      });
      const refreshed = await apiRequest("/api/classes");
      setClasses(refreshed.classes);
      setJoinCode("");
    } catch (err) {
      setError(err.message);
    }
  };

  const createClass = async () => {
    setError("");
    try {
      const data = await apiRequest("/api/classes", {
        method: "POST",
        body: JSON.stringify(newClass),
      });
      setClasses([data.class, ...classes]);
      setNewClass({ name: "", description: "" });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Layout onLogout={onLogout} user={{}} classes={classes} setClasses={setClasses}>
      {() => (
        <>
          <section className="glass shadow-card rounded-3xl p-6 flex flex-col gap-4">
            <h2 className="font-display text-2xl">Dashboard</h2>
            <p className="text-sm text-ink/60">Manage your classes and see replies.</p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-3xl border border-ink/10 bg-white/80 p-5">
                <h3 className="font-semibold text-ink">Join a class</h3>
                <div className="mt-3 flex gap-2">
                  <input
                    className="flex-1 rounded-full border border-ink/10 px-4 py-2"
                    placeholder="Class code"
                    value={joinCode}
                    onChange={(event) => setJoinCode(event.target.value)}
                  />
                  <button
                    type="button"
                    onClick={joinClass}
                    className="rounded-full bg-tide px-4 py-2 text-white"
                  >
                    Join
                  </button>
                </div>
              </div>
              <div className="rounded-3xl border border-ink/10 bg-white/80 p-5">
                <h3 className="font-semibold text-ink">Create a class</h3>
                <div className="mt-3 flex flex-col gap-2">
                  <input
                    className="rounded-2xl border border-ink/10 px-4 py-2"
                    placeholder="Class name"
                    value={newClass.name}
                    onChange={(event) => setNewClass({ ...newClass, name: event.target.value })}
                  />
                  <input
                    className="rounded-2xl border border-ink/10 px-4 py-2"
                    placeholder="Class description"
                    value={newClass.description}
                    onChange={(event) => setNewClass({ ...newClass, description: event.target.value })}
                  />
                  <button
                    type="button"
                    onClick={createClass}
                    className="self-start rounded-full bg-coral px-4 py-2 text-white"
                  >
                    Create class
                  </button>
                </div>
              </div>
            </div>
            {error && <p className="text-sm text-coral">{error}</p>}
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6">
            <div className="glass shadow-card rounded-3xl p-6">
              <h3 className="font-display text-xl">Your classes</h3>
              <div className="mt-4 flex flex-col gap-3">
                {classes.map((item) => (
                  <div key={item.id} className="rounded-2xl bg-white/80 p-4 border border-ink/10">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-ink">{item.name}</p>
                        <p className="text-xs text-ink/60">{item.description}</p>
                      </div>
                      <p className="text-xs text-ink/40">Code {item.class_code}</p>
                    </div>
                  </div>
                ))}
                {!classes.length && <p className="text-sm text-ink/50">No classes yet.</p>}
              </div>
            </div>

            <div className="glass shadow-card rounded-3xl p-6">
              <h3 className="font-display text-xl">Recent replies</h3>
              <div className="mt-4 flex flex-col gap-3">
                {notifications.map((note) => (
                  <div key={note.id} className="rounded-2xl bg-white/80 p-4 border border-ink/10">
                    <p className="text-xs uppercase text-ink/40">Reply</p>
                    <p className="text-sm text-ink">{note.comment_body || "Someone replied to you"}</p>
                    <p className="text-xs text-ink/50">{new Date(note.created_at).toLocaleString()}</p>
                  </div>
                ))}
                {!notifications.length && <p className="text-sm text-ink/50">No notifications yet.</p>}
              </div>
            </div>
          </section>
        </>
      )}
    </Layout>
  );
}

function ClassPage({ onLogout }) {
  const { id } = useParams();
  const [tab, setTab] = useState("discussion");
  const [classInfo, setClassInfo] = useState(null);
  const [posts, setPosts] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [sort, setSort] = useState("new");
  const [search, setSearch] = useState("");
  const [newPost, setNewPost] = useState({ title: "", body: "" });
  const [newAssignment, setNewAssignment] = useState({ title: "", description: "", dueDate: "" });
  const [selectedPost, setSelectedPost] = useState(null);
  const [comments, setComments] = useState([]);

  useEffect(() => {
    apiRequest(`/api/classes/${id}`).then((data) => setClassInfo({ ...data.class, role: data.role }));
  }, [id]);

  useEffect(() => {
    if (tab === "discussion") {
      apiRequest(`/api/classes/${id}/posts?sort=${sort}`).then((data) => setPosts(data.posts));
    } else {
      apiRequest(`/api/classes/${id}/assignments`).then((data) => {
        setAssignments(data.assignments);
        if (classInfo) {
          setClassInfo((prev) => ({ ...prev, role: data.role }));
        }
      });
    }
  }, [id, tab, sort]);

  const createPost = async () => {
    const data = await apiRequest(`/api/classes/${id}/posts`, {
      method: "POST",
      body: JSON.stringify(newPost),
    });
    setPosts([data.post, ...posts]);
    setNewPost({ title: "", body: "" });
  };

  const createAssignment = async () => {
    const data = await apiRequest(`/api/classes/${id}/assignments`, {
      method: "POST",
      body: JSON.stringify(newAssignment),
    });
    setAssignments([...assignments, data.assignment]);
    setNewAssignment({ title: "", description: "", dueDate: "" });
  };

  const openThread = async (post) => {
    setSelectedPost(post);
    const data = await apiRequest(`/api/posts/${post.id}/comments`);
    setComments(data.comments);
  };

  const addComment = async (parentComment, body) => {
    const data = await apiRequest(`/api/posts/${selectedPost.id}/comments`, {
      method: "POST",
      body: JSON.stringify({ body, parentCommentId: parentComment?.id }),
    });
    setComments([...comments, { ...data.comment, author_name: "You" }]);
  };

  const upvote = async (target, type = "post") => {
    await apiRequest("/api/votes", {
      method: "POST",
      body: JSON.stringify({ targetType: type, targetId: target.id, value: 1 }),
    });
    if (type === "post") {
      setPosts(posts.map((post) => (post.id === target.id ? { ...post, score: (post.score || 0) + 1 } : post)));
    } else {
      setComments(
        comments.map((comment) =>
          comment.id === target.id ? { ...comment, score: (comment.score || 0) + 1 } : comment
        )
      );
    }
  };

  const searchPosts = async () => {
    const data = await apiRequest(`/api/classes/${id}/search?query=${encodeURIComponent(search)}`);
    setPosts(data.posts);
  };

  if (!classInfo) {
    return (
      <Layout onLogout={onLogout} user={{}}>
        {() => <p className="text-sm text-ink/60">Loading class...</p>}
      </Layout>
    );
  }

  return (
    <Layout onLogout={onLogout} user={{}}>
      {() => (
        <>
          <section className="glass shadow-card rounded-3xl p-6">
            <p className="text-xs uppercase tracking-[0.3em] text-ink/50">Class</p>
            <h2 className="font-display text-3xl text-ink">{classInfo.name}</h2>
            <p className="text-sm text-ink/70 mt-1">{classInfo.description}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setTab("discussion")}
                className={`rounded-full px-4 py-2 text-xs ${tab === "discussion" ? "bg-tide text-white" : "border border-ink/20"}`}
              >
                General discussion
              </button>
              <button
                type="button"
                onClick={() => setTab("assignments")}
                className={`rounded-full px-4 py-2 text-xs ${tab === "assignments" ? "bg-tide text-white" : "border border-ink/20"}`}
              >
                Assignments
              </button>
            </div>
          </section>

          {tab === "discussion" ? (
            <section className="flex flex-col gap-6">
              <div className="glass shadow-card rounded-3xl p-6 flex flex-col gap-4">
                <div className="flex flex-wrap gap-3 items-center">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSort("new")}
                      className={`rounded-full px-3 py-1 text-xs ${sort === "new" ? "bg-ink text-white" : "border border-ink/20"}`}
                    >
                      Newest
                    </button>
                    <button
                      type="button"
                      onClick={() => setSort("top")}
                      className={`rounded-full px-3 py-1 text-xs ${sort === "top" ? "bg-ink text-white" : "border border-ink/20"}`}
                    >
                      Most upvoted
                    </button>
                  </div>
                  <div className="ml-auto flex gap-2">
                    <input
                      className="rounded-full border border-ink/10 px-4 py-2 text-sm"
                      placeholder="Search posts"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                    />
                    <button
                      type="button"
                      onClick={searchPosts}
                      className="rounded-full bg-tide px-4 py-2 text-white text-sm"
                    >
                      Search
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <input
                    className="rounded-2xl border border-ink/10 px-4 py-2"
                    placeholder="Post title"
                    value={newPost.title}
                    onChange={(event) => setNewPost({ ...newPost, title: event.target.value })}
                  />
                  <textarea
                    className="rounded-2xl border border-ink/10 px-4 py-2 min-h-[90px]"
                    placeholder="Write with Markdown..."
                    value={newPost.body}
                    onChange={(event) => setNewPost({ ...newPost, body: event.target.value })}
                  />
                </div>
                <button
                  type="button"
                  onClick={createPost}
                  className="self-start rounded-full bg-coral px-4 py-2 text-white text-sm"
                >
                  Create post
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} onUpvote={() => upvote(post, "post")} onOpen={openThread} />
                ))}
              </div>

              {selectedPost && (
                <section className="glass shadow-card rounded-3xl p-6">
                  <h3 className="font-display text-xl">Thread: {selectedPost.title}</h3>
                  <div className="mt-4">
                    <CommentThread
                      comments={comments}
                      onReply={addComment}
                      onUpvote={(comment) => upvote(comment, "comment")}
                    />
                  </div>
                </section>
              )}
            </section>
          ) : (
            <section className="flex flex-col gap-6">
              <div className="glass shadow-card rounded-3xl p-6">
                <h3 className="font-display text-xl">Assignments</h3>
                {classInfo.role === "teacher" && (
                  <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-3">
                    <input
                      className="rounded-2xl border border-ink/10 px-4 py-2"
                      placeholder="Title"
                      value={newAssignment.title}
                      onChange={(event) => setNewAssignment({ ...newAssignment, title: event.target.value })}
                    />
                    <input
                      type="date"
                      className="rounded-2xl border border-ink/10 px-4 py-2"
                      value={newAssignment.dueDate}
                      onChange={(event) => setNewAssignment({ ...newAssignment, dueDate: event.target.value })}
                    />
                    <input
                      className="rounded-2xl border border-ink/10 px-4 py-2"
                      placeholder="Description"
                      value={newAssignment.description}
                      onChange={(event) => setNewAssignment({ ...newAssignment, description: event.target.value })}
                    />
                    <button
                      type="button"
                      onClick={createAssignment}
                      className="rounded-full bg-coral px-4 py-2 text-white text-sm"
                    >
                      Add assignment
                    </button>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {assignments.map((assignment) => (
                  <AssignmentCard key={assignment.id} assignment={assignment} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </Layout>
  );
}

function AssignmentPage({ onLogout }) {
  const { id } = useParams();
  const [assignment, setAssignment] = useState(null);
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState({ title: "", body: "" });
  const [selectedPost, setSelectedPost] = useState(null);
  const [comments, setComments] = useState([]);

  useEffect(() => {
    apiRequest(`/api/assignments/${id}`).then((data) => setAssignment(data.assignment));
    apiRequest(`/api/assignments/${id}/posts`).then((data) => setPosts(data.posts));
  }, [id]);

  const createPost = async () => {
    const data = await apiRequest(`/api/assignments/${id}/posts`, {
      method: "POST",
      body: JSON.stringify(newPost),
    });
    setPosts([data.post, ...posts]);
    setNewPost({ title: "", body: "" });
  };

  const openThread = async (post) => {
    setSelectedPost(post);
    const data = await apiRequest(`/api/posts/${post.id}/comments`);
    setComments(data.comments);
  };

  const addComment = async (parentComment, body) => {
    const data = await apiRequest(`/api/posts/${selectedPost.id}/comments`, {
      method: "POST",
      body: JSON.stringify({ body, parentCommentId: parentComment?.id }),
    });
    setComments([...comments, { ...data.comment, author_name: "You" }]);
  };

  const upvote = async (target, type = "post") => {
    await apiRequest("/api/votes", {
      method: "POST",
      body: JSON.stringify({ targetType: type, targetId: target.id, value: 1 }),
    });
    if (type === "post") {
      setPosts(posts.map((post) => (post.id === target.id ? { ...post, score: (post.score || 0) + 1 } : post)));
    } else {
      setComments(
        comments.map((comment) =>
          comment.id === target.id ? { ...comment, score: (comment.score || 0) + 1 } : comment
        )
      );
    }
  };

  if (!assignment) {
    return (
      <Layout onLogout={onLogout} user={{}}>
        {() => <p className="text-sm text-ink/60">Loading assignment...</p>}
      </Layout>
    );
  }

  return (
    <Layout onLogout={onLogout} user={{}}>
      {() => (
        <>
          <section className="glass shadow-card rounded-3xl p-6">
            <p className="text-xs uppercase tracking-[0.3em] text-ink/50">Assignment</p>
            <h2 className="font-display text-3xl">{assignment.title}</h2>
            <p className="text-sm text-ink/60">Due {new Date(assignment.due_date).toLocaleDateString()}</p>
            <p className="text-sm text-ink/70 mt-3">{assignment.description}</p>
          </section>

          <section className="glass shadow-card rounded-3xl p-6 flex flex-col gap-4">
            <h3 className="font-display text-xl">Ask a question</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <input
                className="rounded-2xl border border-ink/10 px-4 py-2"
                placeholder="Question title"
                value={newPost.title}
                onChange={(event) => setNewPost({ ...newPost, title: event.target.value })}
              />
              <textarea
                className="rounded-2xl border border-ink/10 px-4 py-2 min-h-[90px]"
                placeholder="Describe the issue with Markdown"
                value={newPost.body}
                onChange={(event) => setNewPost({ ...newPost, body: event.target.value })}
              />
            </div>
            <button
              type="button"
              onClick={createPost}
              className="self-start rounded-full bg-coral px-4 py-2 text-white text-sm"
            >
              Post question
            </button>
          </section>

          <section className="grid grid-cols-1 gap-4">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} onUpvote={() => upvote(post, "post")} onOpen={openThread} />
            ))}
          </section>

          {selectedPost && (
            <section className="glass shadow-card rounded-3xl p-6">
              <h3 className="font-display text-xl">Thread: {selectedPost.title}</h3>
              <div className="mt-4">
                <CommentThread
                  comments={comments}
                  onReply={addComment}
                  onUpvote={(comment) => upvote(comment, "comment")}
                />
              </div>
            </section>
          )}
        </>
      )}
    </Layout>
  );
}

export default function App() {
  const { user, setUser, loading } = useAuth();
  const navigate = useNavigate();

  const logout = () => {
    setToken(null);
    setUser(null);
    navigate("/auth");
  };

  if (loading) {
    return <p className="text-sm text-ink/60 p-6">Loading...</p>;
  }

  if (!user) {
    return <AuthPage onAuth={(data) => setUser(data)} />;
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage onLogout={logout} />} />
      <Route path="/classes/:id" element={<ClassPage onLogout={logout} />} />
      <Route path="/assignments/:id" element={<AssignmentPage onLogout={logout} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
