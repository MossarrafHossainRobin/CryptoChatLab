"use client";

import { useState } from "react";
import {
  Send,
  Lock,
  Unlock,
  Eye,
  KeyRound,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  Wifi,
  MessageCircle,
  Check,
  CheckCheck,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Cipher utilities (Caesar, Playfair, Rail Fence)                   */
/* ------------------------------------------------------------------ */

function caesarEncrypt(text, shift) {
  shift = parseInt(shift, 10) || 3;
  return text.replace(/[a-zA-Z]/g, (char) => {
    const base = char.charCodeAt(0) < 97 ? 65 : 97;
    return String.fromCharCode(((char.charCodeAt(0) - base + shift) % 26) + base);
  });
}

function caesarDecrypt(ciphertext, shift) {
  shift = parseInt(shift, 10) || 3;
  return ciphertext.replace(/[a-zA-Z]/g, (char) => {
    const base = char.charCodeAt(0) < 97 ? 65 : 97;
    return String.fromCharCode(((char.charCodeAt(0) - base - shift + 26) % 26) + base);
  });
}

function generatePlayfairMatrix(key) {
  let keyStr = key.toUpperCase().replace(/[^A-Z]/g, "").replace(/J/g, "I");
  const alphabet = "ABCDEFGHIKLMNOPQRSTUVWXYZ";
  const combined = keyStr + alphabet;
  const unique = [...new Set(combined.split(""))];
  const matrix = [];
  for (let i = 0; i < 5; i++) {
    matrix.push(unique.slice(i * 5, i * 5 + 5));
  }
  return matrix;
}

function findPosition(matrix, char) {
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (matrix[r][c] === char) return { row: r, col: c };
    }
  }
  return null;
}

function preparePlayfairText(text) {
  let str = text.toUpperCase().replace(/[^A-Z]/g, "").replace(/J/g, "I");
  const pairs = [];
  let i = 0;
  while (i < str.length) {
    let a = str[i];
    let b = str[i + 1] || "X";
    if (a === b) {
      b = "X";
      i--;
    }
    pairs.push([a, b]);
    i += 2;
  }
  return pairs;
}

function playfairEncrypt(plaintext, key) {
  const matrix = generatePlayfairMatrix(key);
  const pairs = preparePlayfairText(plaintext);
  let result = "";
  for (const [a, b] of pairs) {
    const posA = findPosition(matrix, a);
    const posB = findPosition(matrix, b);
    if (!posA || !posB) {
      result += a + b;
      continue;
    }
    if (posA.row === posB.row) {
      result += matrix[posA.row][(posA.col + 1) % 5];
      result += matrix[posB.row][(posB.col + 1) % 5];
    } else if (posA.col === posB.col) {
      result += matrix[(posA.row + 1) % 5][posA.col];
      result += matrix[(posB.row + 1) % 5][posB.col];
    } else {
      result += matrix[posA.row][posB.col];
      result += matrix[posB.row][posA.col];
    }
  }
  return result;
}

function playfairDecrypt(ciphertext, key) {
  const matrix = generatePlayfairMatrix(key);
  const pairs = [];
  for (let i = 0; i < ciphertext.length; i += 2) {
    pairs.push([ciphertext[i], ciphertext[i + 1]]);
  }
  let result = "";
  for (const [a, b] of pairs) {
    const posA = findPosition(matrix, a);
    const posB = findPosition(matrix, b);
    if (!posA || !posB) {
      result += a + b;
      continue;
    }
    if (posA.row === posB.row) {
      result += matrix[posA.row][(posA.col - 1 + 5) % 5];
      result += matrix[posB.row][(posB.col - 1 + 5) % 5];
    } else if (posA.col === posB.col) {
      result += matrix[(posA.row - 1 + 5) % 5][posA.col];
      result += matrix[(posB.row - 1 + 5) % 5][posB.col];
    } else {
      result += matrix[posA.row][posB.col];
      result += matrix[posB.row][posA.col];
    }
  }
  return result;
}

function railfenceEncrypt(text, rails) {
  rails = parseInt(rails, 10) || 2;
  const fence = Array.from({ length: rails }, () => []);
  let rail = 0,
    direction = 1;
  for (const ch of text) {
    fence[rail].push(ch);
    rail += direction;
    if (rail === 0 || rail === rails - 1) direction *= -1;
  }
  return fence.flat().join("");
}

function railfenceDecrypt(ciphertext, rails) {
  rails = parseInt(rails, 10) || 2;
  const pattern = [];
  let rail = 0,
    direction = 1;
  for (let i = 0; i < ciphertext.length; i++) {
    pattern.push(rail);
    rail += direction;
    if (rail === 0 || rail === rails - 1) direction *= -1;
  }
  const fence = Array.from({ length: rails }, () => []);
  let index = 0;
  for (let r = 0; r < rails; r++) {
    for (let i = 0; i < pattern.length; i++) {
      if (pattern[i] === r) fence[r].push(ciphertext[index++]);
    }
  }
  let result = "";
  rail = 0;
  direction = 1;
  for (let i = 0; i < ciphertext.length; i++) {
    result += fence[rail].shift();
    rail += direction;
    if (rail === 0 || rail === rails - 1) direction *= -1;
  }
  return result;
}

/* ------------------------------------------------------------------ */
/*  Step generator with sender/receiver labels                         */
/* ------------------------------------------------------------------ */

function generateSteps(cipher, message, senderName, receiverName) {
  const key = cipher === "caesar" ? "3" : cipher === "playfair" ? "CIPHER" : "2";
  const steps = [];

  // Encryption phase (sender)
  if (cipher === "caesar") {
    steps.push(
      { icon: MessageCircle, label: `${senderName}: Original`, value: message, type: "plain" },
      { icon: ArrowRight, label: `${senderName}: Shift by 3`, value: message.split("").map((ch) => /[a-zA-Z]/.test(ch) ? caesarEncrypt(ch, key) : ch).join(""), type: "intermediate" },
      { icon: Lock, label: `${senderName}: Ciphertext`, value: caesarEncrypt(message, key), type: "cipher" }
    );
  } else if (cipher === "playfair") {
    const pairs = preparePlayfairText(message);
    steps.push(
      { icon: MessageCircle, label: `${senderName}: Original`, value: message, type: "plain" },
      { icon: Eye, label: `${senderName}: Digraphs`, value: pairs.map((p) => p.join("")).join(" "), type: "intermediate" },
      { icon: Lock, label: `${senderName}: Ciphertext`, value: playfairEncrypt(message, key), type: "cipher" }
    );
  } else if (cipher === "railfence") {
    steps.push(
      { icon: MessageCircle, label: `${senderName}: Original`, value: message, type: "plain" },
      { icon: Eye, label: `${senderName}: Zigzag (2 rails)`, value: message, type: "intermediate" },
      { icon: Lock, label: `${senderName}: Ciphertext`, value: railfenceEncrypt(message, key), type: "cipher" }
    );
  }

  const ciphertext = steps[steps.length - 1].value;

  // Decryption phase (receiver)
  if (cipher === "caesar") {
    const decrypted = caesarDecrypt(ciphertext, key);
    steps.push(
      { icon: Lock, label: `${receiverName}: Received`, value: ciphertext, type: "cipher" },
      { icon: ArrowLeft, label: `${receiverName}: Reverse by 3`, value: decrypted, type: "intermediate" },
      { icon: Unlock, label: `${receiverName}: Decrypted`, value: decrypted, type: "plain" }
    );
  } else if (cipher === "playfair") {
    const decrypted = playfairDecrypt(ciphertext, key);
    steps.push(
      { icon: Lock, label: `${receiverName}: Received`, value: ciphertext, type: "cipher" },
      { icon: ArrowLeft, label: `${receiverName}: Reverse Rules`, value: decrypted, type: "intermediate" },
      { icon: Unlock, label: `${receiverName}: Decrypted`, value: decrypted, type: "plain" }
    );
  } else if (cipher === "railfence") {
    const decrypted = railfenceDecrypt(ciphertext, key);
    steps.push(
      { icon: Lock, label: `${receiverName}: Received`, value: ciphertext, type: "cipher" },
      { icon: ArrowLeft, label: `${receiverName}: Reconstruct`, value: decrypted, type: "intermediate" },
      { icon: Unlock, label: `${receiverName}: Decrypted`, value: decrypted, type: "plain" }
    );
  }

  return steps;
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export default function ChatSimulationPage() {
  const [cipher, setCipher] = useState("playfair");
  const [conversation, setConversation] = useState([]);
  const [robinInput, setRobinInput] = useState("");
  const [tusharInput, setTusharInput] = useState("");
  const [activeSteps, setActiveSteps] = useState([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [networkStatus, setNetworkStatus] = useState("idle");
  const [typing, setTyping] = useState(false);

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const simulateSend = async (senderId, text) => {
    if (!text.trim() || isAnimating) return;
    const senderName = senderId === "robin" ? "Robin" : "Tushar";
    const receiverName = senderId === "robin" ? "Tushar" : "Robin";
    const steps = generateSteps(cipher, text.trim(), senderName, receiverName);
    setIsAnimating(true);
    setActiveSteps([]);
    setNetworkStatus("sending");

    // Show encryption steps (first 3)
    for (let i = 0; i < 3; i++) {
      setActiveSteps((prev) => [...prev, steps[i]]);
      await sleep(550);
    }

    // Add message to conversation (unread)
    const messageId = Date.now();
    setConversation((prev) => [
      ...prev,
      {
        id: messageId,
        senderId,
        text: text.trim(),
        timestamp: new Date(),
        read: false,
      },
    ]);

    // Clear the sender's input
    if (senderId === "robin") setRobinInput("");
    else setTusharInput("");

    // Simulate network transfer
    setNetworkStatus("sending");
    setTyping(true);
    await sleep(900);
    setTyping(false);
    setNetworkStatus("received");
    await sleep(400);

    // Show decryption steps (last 3)
    for (let i = 3; i < steps.length; i++) {
      setActiveSteps((prev) => [...prev, steps[i]]);
      await sleep(550);
    }

    // Mark message as read
    setConversation((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, read: true } : m))
    );

    setNetworkStatus("idle");
    setIsAnimating(false);
  };

  const resetSimulation = () => {
    setConversation([]);
    setActiveSteps([]);
    setRobinInput("");
    setTusharInput("");
    setNetworkStatus("idle");
    setTyping(false);
  };

  // Render conversation for a specific user's perspective
  const renderMessages = (userId) => {
    return conversation.map((msg) => {
      const isOwn = msg.senderId === userId;
      return (
        <div
          key={msg.id}
          className={`d-flex ${isOwn ? "justify-content-end" : "justify-content-start"} mb-2`}
        >
          <div
            className={`p-2 rounded-3 ${
              isOwn ? "bg-primary text-white" : "bg-white text-dark border"
            }`}
            style={{ maxWidth: "80%" }}
          >
            <div className="small">{msg.text}</div>
            <div className="d-flex justify-content-between align-items-center mt-1">
              <span className={isOwn ? "text-white-50" : "text-muted"} style={{ fontSize: "10px" }}>
                {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
              {isOwn && (
                <span className="text-white-50" style={{ fontSize: "12px" }}>
                  {msg.read ? <CheckCheck size={14} /> : <Check size={14} />}
                </span>
              )}
            </div>
          </div>
        </div>
      );
    });
  };

  return (
    <div className="container-fluid py-4 px-3" style={{ background: "#f0f2f5", minHeight: "100vh" }}>
      {/* Header */}
      <div className="row mb-3">
        <div className="col-12 text-center">
          <h1 className="fw-bold display-5 mb-1" style={{ color: "#2563eb" }}>
            <ShieldCheck size={36} className="me-2" />
            SecureChat Simulation
          </h1>
          <p className="text-muted small mb-0">
            Robin and Tushar exchange encrypted messages
          </p>
        </div>
      </div>

      {/* Cipher selector */}
      <div className="row justify-content-center mb-4">
        <div className="col-12 col-lg-6">
          <div className="card shadow-sm border-0 rounded-4 p-3">
            <div className="d-flex justify-content-center gap-2">
              {["caesar", "playfair", "railfence"].map((c) => (
                <button
                  key={c}
                  className={`btn ${cipher === c ? "btn-primary" : "btn-outline-primary"}`}
                  onClick={() => setCipher(c)}
                >
                  {c.charAt(0).toUpperCase() + c.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Chat Panels & Network Visualization */}
      <div className="row g-3">
        {/* Robin's card */}
        <div className="col-md-4">
          <div className="card h-100 shadow-sm border-0 rounded-4 d-flex flex-column">
            <div className="card-header bg-white border-0 pt-3 pb-0">
              <div className="d-flex align-items-center">
                <span className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center me-2" style={{ width: 40, height: 40 }}>
                  R
                </span>
                <div>
                  <h6 className="fw-bold mb-0">Robin</h6>
                  <small className="text-muted">Encrypting & Sending</small>
                </div>
              </div>
            </div>
            <div className="card-body overflow-auto flex-grow-1" style={{ height: "300px" }}>
              {conversation.length === 0 ? (
                <div className="text-center text-muted py-5">
                  <Lock size={40} className="mb-2" />
                  <p>No messages yet</p>
                </div>
              ) : (
                renderMessages("robin")
              )}
            </div>
            <div className="card-footer bg-white border-0 p-2">
              <div className="input-group">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Robin, type..."
                  value={robinInput}
                  onChange={(e) => setRobinInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && simulateSend("robin", robinInput)}
                  disabled={isAnimating}
                />
                <button
                  className="btn btn-primary"
                  onClick={() => simulateSend("robin", robinInput)}
                  disabled={isAnimating || !robinInput.trim()}
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Middle: Process visualization */}
        <div className="col-md-4">
          <div className="card h-100 shadow-sm border-0 rounded-4">
            <div className="card-header bg-white border-0 pt-3 pb-0">
              <h6 className="fw-bold mb-0 text-center">
                <Wifi size={20} className="me-1 text-primary" />
                {networkStatus === "sending" ? "Transmitting..." : networkStatus === "received" ? "Received" : "Ready"}
              </h6>
            </div>
            <div className="card-body overflow-auto" style={{ height: "380px" }}>
              <div className="d-flex flex-column gap-2">
                {activeSteps.map((step, idx) => {
                  if (!step) return null;
                  const alertClass = step.type === "cipher" ? "alert-warning" : step.type === "plain" ? "alert-success" : "alert-info";
                  const StepIcon = step.icon || KeyRound;
                  return (
                    <div key={idx} className={`alert ${alertClass} py-2 px-2 d-flex align-items-center`}>
                      <StepIcon size={16} className="me-2 flex-shrink-0" />
                      <div className="flex-grow-1">
                        <div className="small fw-bold">{step.label}</div>
                        <div className="font-monospace small">{step.value}</div>
                      </div>
                    </div>
                  );
                })}
                {activeSteps.length === 0 && (
                  <div className="text-center text-muted py-5">
                    <KeyRound size={40} className="mb-2" />
                    <p>Send a message</p>
                  </div>
                )}
                {typing && (
                  <div className="d-flex align-items-center text-muted small">
                    <span className="spinner-border spinner-border-sm me-2" role="status" />
                    Decrypting...
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tushar's card */}
        <div className="col-md-4">
          <div className="card h-100 shadow-sm border-0 rounded-4 d-flex flex-column">
            <div className="card-header bg-white border-0 pt-3 pb-0">
              <div className="d-flex align-items-center">
                <span className="bg-success text-white rounded-circle d-inline-flex align-items-center justify-content-center me-2" style={{ width: 40, height: 40 }}>
                  T
                </span>
                <div>
                  <h6 className="fw-bold mb-0">Tushar</h6>
                  <small className="text-muted">Receiving & Decrypting</small>
                </div>
              </div>
            </div>
            <div className="card-body overflow-auto flex-grow-1" style={{ height: "300px" }}>
              {conversation.length === 0 ? (
                <div className="text-center text-muted py-5">
                  <Unlock size={40} className="mb-2" />
                  <p>No messages yet</p>
                </div>
              ) : (
                renderMessages("tushar")
              )}
            </div>
            <div className="card-footer bg-white border-0 p-2">
              <div className="input-group">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Tushar, type..."
                  value={tusharInput}
                  onChange={(e) => setTusharInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && simulateSend("tushar", tusharInput)}
                  disabled={isAnimating}
                />
                <button
                  className="btn btn-success"
                  onClick={() => simulateSend("tushar", tusharInput)}
                  disabled={isAnimating || !tusharInput.trim()}
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reset button */}
      <div className="text-center mt-3">
        <button className="btn btn-outline-secondary" onClick={resetSimulation} disabled={isAnimating}>
          <RefreshCw size={18} className="me-1" /> Reset Conversation
        </button>
      </div>

      {/* Footer note */}
      <div className="text-center mt-2">
        <small className="text-muted">
          <ShieldCheck size={14} className="me-1" />
          All messages are encrypted using {cipher.charAt(0).toUpperCase() + cipher.slice(1)} cipher
        </small>
      </div>
    </div>
  );
}