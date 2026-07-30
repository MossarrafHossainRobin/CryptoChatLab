"use client";

import { Bot, Send, ShieldCheck } from "lucide-react";
import { useState } from "react";

const answers = {
  caesar: "Caesar Cipher shifts every letter by a fixed number. Example: HELLO with shift 3 becomes KHOOR.",
  aes: "AES is a modern symmetric block cipher. The same secret key is used to encrypt and decrypt data.",
  rsa: "RSA uses a public key for encryption and a private key for decryption.",
  hacker: "The hacker sees ciphertext instead of readable plaintext. Without the correct key, the message stays protected."
};

function replyFor(text) {
  const value = text.toLowerCase();
  const key = Object.keys(answers).find((item) => value.includes(item));
  return key ? answers[key] : "Ask me about Caesar, AES, RSA, keys, ciphertext, or how a hacker is blocked.";
}

export default function PublicCryptoBot() {
  const [messages, setMessages] = useState([{ id: 1, mine: false, text: "Hi! I am CryptoBot. Ask me a cryptography question." }]);
  const [text, setText] = useState("");
  const send = () => {
    const clean = text.trim();
    if (!clean) return;
    setMessages((items) => [...items, { id: Date.now(), mine: true, text: clean }, { id: Date.now()+1, mine: false, text: replyFor(clean) }]);
    setText("");
  };
  return <div className="messenger-card">
    <div className="messenger-header"><div className="bot-avatar"><Bot size={24}/></div><div><h3>CryptoBot</h3><p><span className="online-dot"/> Online learning assistant</p></div><ShieldCheck className="ml-auto" size={21}/></div>
    <div className="messenger-messages panel-scroll">
      {messages.map((message) => <div key={message.id} className={`bot-row ${message.mine ? "mine" : ""}`}><div className={`bot-bubble ${message.mine ? "mine" : ""}`}>{message.text}</div></div>)}
    </div>
    <div className="messenger-composer"><input value={text} onChange={(e)=>setText(e.target.value)} onKeyDown={(e)=>e.key === "Enter" && send()} placeholder="Message CryptoBot..."/><button onClick={send} aria-label="Send"><Send size={19}/></button></div>
  </div>;
}
