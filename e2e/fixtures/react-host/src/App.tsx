import { useEffect, useRef, useState } from "react";

type ParrotMessage = { id: string; text: string; user: { nick: string } };

const token = new URLSearchParams(location.search).get("token") ?? undefined;

/** Renders <parrot-chat> and lists every `parrot:message` it dispatches. */
export function App() {
  const chat = useRef<HTMLElement>(null);
  const [messages, setMessages] = useState<ParrotMessage[]>([]);
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    const el = chat.current;
    if (!el) return;
    const onMessage = (e: Event) => {
      const m = (e as CustomEvent<ParrotMessage>).detail;
      setMessages((ms) => (ms.some((x) => x.id === m.id) ? ms : [...ms, m]));
    };
    const onStatus = (e: Event) => setStatus((e as CustomEvent<string>).detail);
    el.addEventListener("parrot:message", onMessage);
    el.addEventListener("parrot:status", onStatus);
    return () => {
      el.removeEventListener("parrot:message", onMessage);
      el.removeEventListener("parrot:status", onStatus);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.parrotStatus = status;
  }, [status]);

  return (
    <main>
      <h1>React host</h1>
      <parrot-chat ref={chat} token={token} open="" />
      <h2>Events seen by React</h2>
      <ul data-testid="react-events">
        {messages.map((m) => (
          <li key={m.id}>
            {m.user.nick}: {m.text}
          </li>
        ))}
      </ul>
    </main>
  );
}
