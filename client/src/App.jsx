import { useEffect, useState } from "react";

function randomColor() {
  return (
    "#" +
    Math.floor(Math.random() * 16777215)
      .toString(16)
      .padStart(6, "0")
  );
}

export default function App() {
  const [socket, setSocket] = useState(null);
  const [name, setName] = useState("");
  const [savedName, setSavedName] = useState("");
  const [color, setColor] = useState("");
  const [text, setText] = useState("");
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:3000");

    ws.onopen = () => addSystem("🟢 Connected");
    ws.onclose = () => addSystem("🔴 Disconnected");

    ws.onmessage = (e) => {
      const data = JSON.parse(e.data);
      setMessages((prev) => [...prev, data]);
    };

    setSocket(ws);
    return () => ws.close();
  }, []);

  const saveName = () => {
    setSavedName(name);
    setColor(randomColor());
  };

  const send = () => {
    if (!socket || !text || !savedName) return;

    socket.send(
      JSON.stringify({
        name: savedName,
        color,
        text,
      })
    );
    setText("");
  };

  const addSystem = (msg) => {
    setMessages((prev) => [...prev, { system: true, text: msg }]);
  };

  return (
    <div style={{ padding: 20, fontFamily: "Arial" }}>
      <h2>React + WebSocket</h2>

      {!savedName && (
        <div style={{ marginBottom: 10 }}>
          <input
            placeholder="Nama"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button onClick={saveName}>Save</button>
        </div>
      )}

      {savedName && (
        <p>
          Login sebagai <b style={{ color }}>{savedName}</b>
        </p>
      )}

      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Ketik pesan"
        disabled={!savedName}
      />
      <button onClick={send} disabled={!savedName}>
        Kirim
      </button>

      <div style={{ marginTop: 20 }}>
        {messages.map((m, i) => (
          <div key={i}>
            {m.system ? (
              <i>{m.text}</i>
            ) : (
              <span>
                <b style={{ color: m.color }}>{m.name}</b>: {m.text}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
