import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ref,
  push,
  onChildAdded,
  query,
  limitToLast,
  runTransaction,
  serverTimestamp,
} from "firebase/database";
import { chatDb } from "../components/ChatFirebase";
import "../Chat.css";

const SLOWMODE_MS = 2000;
const HISTORY = 100;
const MAX_LENGTH = 300;

const getCookie = (name) =>
  document.cookie
    .split("; ")
    .find((row) => row.startsWith(name + "="))
    ?.split("=")[1];

// A steady colour per name, so people are easy to tell apart.
const hueFor = (name = "") => {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
  return h;
};

const formatTime = (ts) =>
  typeof ts === "number"
    ? new Date(ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : "";

export default function Chat() {
  const [username, setUsername] = useState(() =>
    localStorage.getItem("chat_username")
  );
  const [usernameInput, setUsernameInput] = useState("");
  const [nameError, setNameError] = useState("");
  const [messageInput, setMessageInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [sendDisabled, setSendDisabled] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [unseen, setUnseen] = useState(0);

  const embedded = window.self !== window.top;

  const lastMessageTime = useRef(0);
  const listRef = useRef(null);
  const stuckToBottom = useRef(true);
  const sendTimer = useRef(null);

  // Use the same colour theme as the rest of the site
  useLayoutEffect(() => {
    const saved = getCookie("theme");
    document.documentElement.dataset.theme = saved
      ? decodeURIComponent(saved)
      : "green";
  }, []);

  // ===== LISTEN FOR MESSAGES (latest 100 only) =====
  useEffect(() => {
    const messagesRef = query(ref(chatDb, "messages"), limitToLast(HISTORY));
    const unsubscribe = onChildAdded(messagesRef, (snapshot) => {
      const data = snapshot.val();
      if (!data) return;
      setMessages((prev) => [...prev, { ...data, id: snapshot.key }]);
    });
    return () => {
      unsubscribe();
      clearTimeout(sendTimer.current);
    };
  }, []);

  // ===== STAY AT THE BOTTOM =====
  const scrollToBottom = (smooth = false) => {
    const el = listRef.current;
    if (!el) return;
    // long jumps would take ages to glide, so only glide short distances
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth && distance < 800 ? "smooth" : "auto",
    });
    stuckToBottom.current = true;
    setUnseen(0);
  };

  // New message: follow it if the reader is at the bottom, otherwise just count it
  const seenCount = useRef(0);
  useLayoutEffect(() => {
    const added = messages.length - seenCount.current;
    seenCount.current = messages.length;
    if (added <= 0) return;
    const mine = messages[messages.length - 1]?.username === username;
    if (stuckToBottom.current || mine) {
      // first batch jumps straight down, later ones glide
      scrollToBottom(added === 1 && messages.length > 1);
    } else {
      setUnseen((n) => n + added);
    }
  }, [messages, username]);

  // The chat starts hidden inside the home page. When it opens (or the window
  // is resized / expanded) and the reader was at the bottom, stay at the bottom.
  useEffect(() => {
    const el = listRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      if (stuckToBottom.current) el.scrollTop = el.scrollHeight;
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleScroll = () => {
    const el = listRef.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
    stuckToBottom.current = atBottom;
    if (atBottom) setUnseen(0);
  };

  // ===== FULL SCREEN =====
  // Inside the home page the chat is a small popup in an iframe, so it asks
  // the page around it to grow. Opened on its own (/chat) it is already full.
  const toggleExpanded = (value = !expanded) => {
    setExpanded(value);
    window.parent.postMessage({ type: "chat-expand", expanded: value }, window.location.origin);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && expanded) toggleExpanded(false);
    };
    // the page around the chat can also ask it to shrink (Esc pressed out there)
    const onMessage = (e) => {
      if (e.origin === window.location.origin && e.data?.type === "chat-collapse")
        setExpanded(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("message", onMessage);
    };
  });

  // ===== USERNAME =====
  const claimUsername = async () => {
    const rawName = usernameInput.trim().slice(0, 20);
    const finalName =
      rawName || `Guest${Math.floor(1000 + Math.random() * 9000)}`;
    const key = finalName.toLowerCase();

    // Firebase keys can't contain . $ # [ ] /
    if (/[.$#[\]/]/.test(key)) {
      setNameError("Names can't contain . $ # [ ] /");
      return;
    }

    try {
      const result = await runTransaction(
        ref(chatDb, "usernames/" + key),
        (current) => (current === null ? true : undefined)
      );

      if (!result.committed) {
        setNameError("That name is taken, try another.");
        return;
      }

      setUsername(finalName);
      localStorage.setItem("chat_username", finalName);
    } catch {
      setNameError("Couldn't reach the chat. Check your connection.");
    }
  };

  // ===== SEND MESSAGE (SLOWMODE) =====
  const sendMessage = async (e) => {
    e.preventDefault();

    const now = Date.now();
    if (now - lastMessageTime.current < SLOWMODE_MS) return;

    const text = messageInput.trim();
    if (!text) return;

    lastMessageTime.current = now;
    setSendDisabled(true);
    setMessageInput("");

    try {
      await push(ref(chatDb, "messages"), {
        username,
        message: text,
        timestamp: serverTimestamp(),
      });
    } catch {
      setMessageInput(text); // give the text back so nothing is lost
    }

    sendTimer.current = setTimeout(() => setSendDisabled(false), SLOWMODE_MS);
  };

  return (
    <>
      <div className={`chat ${expanded ? "expanded" : ""}`}>
        {!username && <div className="blur-background" />}
        {!username && (
          <div id="username-container">
            <h3>Pick a name</h3>
            <input
              type="text"
              placeholder="Name (or leave blank)"
              maxLength={20}
              value={usernameInput}
              onChange={(e) => {
                setUsernameInput(e.target.value);
                setNameError("");
              }}
              onKeyDown={(e) => e.key === "Enter" && claimUsername()}
              autoFocus
            />
            {nameError && <p className="name-error">{nameError}</p>}
            <button style={{ marginTop: 10 }} onClick={claimUsername}>
              Join
            </button>
          </div>
        )}

        <div className="chat-header">
          <span className="chat-title">
            <i className="fa-solid fa-message-dots"></i> Chat
          </span>
          {embedded && (
            <button
              type="button"
              className="chat-icon-btn"
              onClick={() => toggleExpanded()}
              title={expanded ? "Exit full screen (Esc)" : "Full screen"}
              aria-label={expanded ? "Exit full screen" : "Full screen"}
            >
              <i
                className={`fa-solid ${expanded ? "fa-compress" : "fa-expand"}`}
              ></i>
            </button>
          )}
        </div>

        <div className="chat-body">
          <ul id="messages" ref={listRef} onScroll={handleScroll}>
            {messages.length === 0 && (
              <li className="chat-empty">No messages yet. Say hi!</li>
            )}
            {messages.map((msg) => {
              const mine = msg.username === username;
              return (
                <li key={msg.id} className={mine ? "sent" : "receive"}>
                  {!mine && (
                    <span
                      className="avatar"
                      style={{ background: `hsl(${hueFor(msg.username)} 55% 42%)` }}
                      aria-hidden="true"
                    >
                      {(msg.username || "?")[0].toUpperCase()}
                    </span>
                  )}
                  <div className="bubble">
                    {!mine && <span className="msg-name">{msg.username}</span>}
                    <span className="msg-text">{msg.message}</span>
                    <time>{formatTime(msg.timestamp)}</time>
                  </div>
                </li>
              );
            })}
          </ul>

          {unseen > 0 && (
            <button
              type="button"
              className="jump-btn"
              onClick={() => scrollToBottom(true)}
            >
              <i className="fa-solid fa-arrow-down"></i> {unseen} new
            </button>
          )}
        </div>

        {username && (
          <form id="message-form" onSubmit={sendMessage}>
            <input
              autoComplete="off"
              placeholder="Message..."
              maxLength={MAX_LENGTH}
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              type="text"
            />
            <button type="submit" disabled={sendDisabled}>
              Send
            </button>
          </form>
        )}
      </div>
    </>
  );
}
