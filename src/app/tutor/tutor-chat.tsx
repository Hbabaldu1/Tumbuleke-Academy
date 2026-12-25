"use client";

import { createElement, useEffect, useState, type ReactNode } from "react";

type CourseOption = { id: string; title: string };
type Message = { id: string; role: "USER" | "ASSISTANT" | "SYSTEM"; content: string };
type Conversation = { id: string; title: string; mode: string; messages: Message[] };
type TutorMode = "LEARN" | "PRACTICE" | "QUIZ" | "EXPLAIN" | "REVISION" | "STUDY_PLAN";

const modes: Array<[TutorMode, string]> = [
  ["LEARN", "Learn"], ["PRACTICE", "Practice"], ["QUIZ", "Quiz"],
  ["EXPLAIN", "Explain"], ["REVISION", "Revision"], ["STUDY_PLAN", "Study plan"],
];

function renderInline(text: string): ReactNode[] {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean).map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`")) return <code key={index}>{part.slice(1, -1)}</code>;
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*")) return <em key={index}>{part.slice(1, -1)}</em>;
    return part;
  });
}

function MarkdownContent({ content }: { content: string }) {
  const blocks: ReactNode[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];
  let code: string[] | null = null;
  let codeLanguage = "";
  const flushParagraph = () => {
    if (paragraph.length) blocks.push(<p key={`p-${blocks.length}`}>{renderInline(paragraph.join(" "))}</p>);
    paragraph = [];
  };
  const flushList = () => {
    if (list.length) blocks.push(<ul key={`ul-${blocks.length}`}>{list.map((item, index) => <li key={index}>{renderInline(item)}</li>)}</ul>);
    list = [];
  };

  for (const line of content.split(/\r?\n/)) {
    if (code) {
      if (line.startsWith("```")) {
        blocks.push(<pre key={`code-${blocks.length}`}><code className={codeLanguage ? `language-${codeLanguage}` : undefined}>{code.join("\n")}</code></pre>);
        code = null;
        codeLanguage = "";
      } else code.push(line);
      continue;
    }
    if (line.startsWith("```")) {
      flushParagraph();
      flushList();
      code = [];
      codeLanguage = line.slice(3).trim().replace(/[^a-zA-Z0-9_-]/g, "");
      continue;
    }
    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    if (heading) {
      flushParagraph();
      flushList();
      blocks.push(createElement(`h${heading[1].length}`, { key: `h-${blocks.length}` }, ...renderInline(heading[2])));
    } else if (/^\s*[-*]\s+/.test(line)) {
      flushParagraph();
      list.push(line.replace(/^\s*[-*]\s+/, ""));
    } else if (!line.trim()) {
      flushParagraph();
      flushList();
    } else {
      flushList();
      paragraph.push(line);
    }
  }
  flushParagraph();
  flushList();
  if (code) blocks.push(<pre key={`code-${blocks.length}`}><code>{code.join("\n")}</code></pre>);
  return <>{blocks}</>;
}

export default function TutorChat({ courses }: { courses: CourseOption[] }) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [conversationId, setConversationId] = useState("");
  const [courseId, setCourseId] = useState(courses[0]?.id ?? "");
  const [mode, setMode] = useState<TutorMode>("LEARN");
  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [feedbackSent, setFeedbackSent] = useState(false);

  async function loadConversations() {
    const response = await fetch("/api/tutor/conversations");
    if (!response.ok) {
      setError("Tutor conversations could not be loaded.");
      return;
    }
    const data = await response.json() as { conversations: Conversation[] };
    setConversations(data.conversations);
  }

  useEffect(() => { void loadConversations(); }, []);

  async function sendMessage() {
    const submittedMessage = message.trim();
    if (!submittedMessage || loading) return;
    setLoading(true);
    setError("");
    const assistantId = `assistant-${Date.now()}`;
    setMessages((current) => [...current,
      { id: `user-${Date.now()}`, role: "USER", content: submittedMessage },
      { id: assistantId, role: "ASSISTANT", content: "" },
    ]);
    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: conversationId || undefined, courseId: courseId || undefined, mode, message: submittedMessage }),
      });
      if (!response.ok) {
        const body = await response.json() as { error?: string };
        throw new Error(body.error || "Tutor request failed.");
      }
      if (!response.body) throw new Error("Streaming is unavailable. Retry your message.");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let completed = false;
      while (true) {
        const { value, done } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";
        for (const event of events) {
          const line = event.split("\n").find((item) => item.startsWith("data: "));
          if (!line) continue;
          const data = JSON.parse(line.slice(6)) as { delta?: string; done?: boolean; conversationId?: string; error?: string };
          if (data.error) throw new Error(data.error);
          if (data.delta) setMessages((current) => current.map((item) => item.id === assistantId ? { ...item, content: item.content + data.delta } : item));
          if (data.done && data.conversationId) {
            setConversationId(data.conversationId);
            completed = true;
          }
        }
        if (done) break;
      }
      if (!completed) throw new Error("The tutor response ended unexpectedly. Retry your message.");
      setMessage("");
      await loadConversations();
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Tutor request failed.");
      setMessages((current) => current.filter((item) => item.id !== assistantId || item.content.length > 0));
    } finally {
      setLoading(false);
    }
  }

  async function deleteConversation(id: string) {
    const response = await fetch("/api/tutor/conversations", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId: id }),
    });
    if (!response.ok) {
      setError("Conversation could not be deleted.");
      return;
    }
    setConversations((current) => current.filter((item) => item.id !== id));
    if (conversationId === id) newConversation();
  }

  async function sendFeedback(helpful: boolean) {
    if (!conversationId || feedbackSent) return;
    const response = await fetch("/api/tutor/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId, helpful }),
    });
    if (!response.ok) {
      setError("Feedback could not be saved.");
      return;
    }
    setFeedbackSent(true);
  }

  function openConversation(conversation: Conversation) {
    setConversationId(conversation.id);
    setMessages(conversation.messages);
    setMode(modes.find(([value]) => value === conversation.mode)?.[0] ?? "LEARN");
    setFeedbackSent(false);
  }

  function newConversation() {
    setConversationId("");
    setMessages([]);
    setError("");
    setFeedbackSent(false);
  }

  return <div className="tutor-layout">
    <aside className="card tutor-sidebar">
      <div className="section-header"><h2>Conversations</h2><button className="btn secondary" onClick={newConversation}>New</button></div>
      {conversations.length ? <div className="tutor-history">{conversations.map((conversation) => <div className="tutor-history-row" key={conversation.id}>
        <button onClick={() => openConversation(conversation)}>{conversation.title}</button>
        <button className="tutor-delete" aria-label="Delete conversation" onClick={() => void deleteConversation(conversation.id)}>×</button>
      </div>)}</div> : <p className="muted">No saved conversations.</p>}
    </aside>
    <section className="card tutor-panel">
      <div className="tutor-controls">
        <div className="field"><label htmlFor="mode">Tutor mode</label><select id="mode" value={mode} onChange={(event) => setMode(event.target.value as TutorMode)}>{modes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
        <div className="field"><label htmlFor="course">Course context</label><select id="course" value={courseId} onChange={(event) => setCourseId(event.target.value)}><option value="">General learning context</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}</select></div>
      </div>
      <div className="tutor-messages" aria-live="polite">
        {messages.length ? messages.map((item) => <article className={`tutor-message ${item.role.toLowerCase()}`} key={item.id}>
          <strong>{item.role === "ASSISTANT" ? "Tumbuleke Academy AI Tutor" : "You"}</strong>
          {item.role === "ASSISTANT" ? <MarkdownContent content={item.content} /> : <p>{item.content}</p>}
          {item.role === "ASSISTANT" && <button className="btn secondary" onClick={() => void navigator.clipboard.writeText(item.content)}>Copy</button>}
          {item.role === "ASSISTANT" && conversationId && <div className="header-actions"><button className="btn secondary" disabled={feedbackSent} onClick={() => void sendFeedback(true)}>Helpful</button><button className="btn secondary" disabled={feedbackSent} onClick={() => void sendFeedback(false)}>Not helpful</button></div>}
        </article>) : <div className="empty">Ask a question or choose a learning mode to begin.</div>}
      </div>
      {error && <p className="notice error">{error}</p>}
      <div className="tutor-composer">
        <label className="field"><span>Message</span><textarea value={message} onChange={(event) => setMessage(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void sendMessage(); } }} placeholder="Ask your learning question..." /></label>
        <button className="btn" onClick={() => void sendMessage()} disabled={loading || !message.trim()}>{loading ? "Thinking..." : "Send"}</button>
      </div>
      <p className="muted">AI-generated learning support can be wrong. Quiz practice is not an official assessment.</p>
    </section>
  </div>;
}
