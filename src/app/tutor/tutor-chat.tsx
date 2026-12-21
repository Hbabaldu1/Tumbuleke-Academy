"use client";

import { useEffect, useState } from "react";

type CourseOption = { id: string; title: string };
type Message = { id: string; role: "USER" | "ASSISTANT" | "SYSTEM"; content: string };
type Conversation = { id: string; title: string; mode: string; messages: Message[] };

const modes = [
  ["LEARN", "Learn"], ["PRACTICE", "Practice"], ["QUIZ", "Quiz"],
  ["EXPLAIN", "Explain"], ["REVISION", "Revision"], ["STUDY_PLAN", "Study plan"],
] as const;

export default function TutorChat({ courses }: { courses: CourseOption[] }) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [conversationId, setConversationId] = useState("");
  const [courseId, setCourseId] = useState(courses[0]?.id ?? "");
  const [mode, setMode] = useState<(typeof modes)[number][0]>("LEARN");
  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadConversations() {
    setError("");
    const response = await fetch("/api/tutor/conversations");
    if (!response.ok) { setError("Tutor conversations could not be loaded."); return; }
    const data = await response.json() as { conversations: Conversation[] };
    setConversations(data.conversations);
  }

  useEffect(() => { void loadConversations(); }, []);

  async function sendMessage() {
    if (!message.trim() || loading) return;
    setLoading(true);
    setError("");
    const userMessage: Message = { id: `local-${Date.now()}`, role: "USER", content: message.trim() };
    setMessages((current) => [...current, userMessage]);
    try {
      const response = await fetch("/api/tutor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ conversationId: conversationId || undefined, courseId: courseId || undefined, mode, message: message.trim() }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Tutor request failed.");
      setConversationId(data.conversationId);
      setMessages((current) => [...current, { id: `assistant-${Date.now()}`, role: "ASSISTANT", content: data.text }]);
      setMessage("");
      await loadConversations();
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Tutor request failed.");
    } finally {
      setLoading(false);
    }
  }

  async function deleteConversation(id: string) {
    const response = await fetch("/api/tutor/conversations", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ conversationId: id }) });
    if (!response.ok) { setError("Conversation could not be deleted."); return; }
    setConversations((current) => current.filter((item) => item.id !== id));
    if (conversationId === id) newConversation();
  }

  function openConversation(conversation: Conversation) {
    setConversationId(conversation.id);
    setMessages(conversation.messages);
    setMode(["LEARN","PRACTICE","QUIZ","EXPLAIN","REVISION","STUDY_PLAN"].includes(conversation.mode) ? conversation.mode as (typeof modes)[number][0] : "LEARN");
  }

  function newConversation() {
    setConversationId("");
    setMessages([]);
    setError("");
  }

  return <div className="tutor-layout"><aside className="card tutor-sidebar"><div className="section-header"><h2>Conversations</h2><button className="btn secondary" onClick={newConversation}>New</button></div>{conversations.length ? <div className="tutor-history">{conversations.map((conversation) => <div className="tutor-history-row" key={conversation.id}><button onClick={() => openConversation(conversation)}>{conversation.title}</button><button className="tutor-delete" aria-label="Delete conversation" onClick={() => deleteConversation(conversation.id)}>×</button></div>)}</div> : <p className="muted">No saved conversations.</p>}</aside><section className="card tutor-panel"><div className="tutor-controls"><div className="field"><label htmlFor="mode">Tutor mode</label><select id="mode" value={mode} onChange={(event) => setMode(event.target.value as (typeof modes)[number][0])}>{modes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div><div className="field"><label htmlFor="course">Course context</label><select id="course" value={courseId} onChange={(event) => setCourseId(event.target.value)}><option value="">General learning context</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}</select></div></div><div className="tutor-messages" aria-live="polite">{messages.length ? messages.map((item) => <article className={`tutor-message ${item.role.toLowerCase()}`} key={item.id}><strong>{item.role === "ASSISTANT" ? "Tumbuleke Academy AI Tutor" : "You"}</strong><p>{item.content}</p>{item.role === "ASSISTANT" && <button className="btn secondary" onClick={() => void navigator.clipboard.writeText(item.content)}>Copy</button>}</article>) : <div className="empty">Ask a question or choose a learning mode to begin.</div>}</div>{error && <p className="notice error">{error}</p>}<div className="tutor-composer"><label className="field"><span>Message</span><textarea value={message} onChange={(event) => setMessage(event.target.value)} maxLength={4000} placeholder="What would you like to learn?" /></label><button className="btn" disabled={loading || !message.trim()} onClick={() => void sendMessage()}>{loading ? "Thinking..." : "Send"}</button></div></section></div>;
}
