import React, { useState, useEffect, useRef } from "react";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
  deleteDoc,
  doc,
  getDocs,
} from "firebase/firestore";
import { db, auth } from "./firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import Login from "./Login";
import "./bootstrap.min.css";

function App() {
  const [user, setUser] = useState(null); // 🔹 track user
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef(null);

  // 🔹 listen for auth changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // 🔹 fetch messages if logged in
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "messages"), orderBy("createdAt"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const msgs = [];
      querySnapshot.forEach((doc) => {
        msgs.push({ id: doc.id, ...doc.data() });
      });
      setMessages(msgs);
      scrollToBottom();
    });
    return () => unsubscribe();
  }, [user]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (newMessage.trim() === "") return;

    await addDoc(collection(db, "messages"), {
      text: newMessage,
      createdAt: serverTimestamp(),
      userId: user.uid, // 🔹 save user info
      email: user.email,
    });

    setNewMessage("");
  };

  const handleClearChat = async () => {
    try {
      const q = query(collection(db, "messages"));
      const snapshot = await getDocs(q);

      snapshot.forEach(async (docSnap) => {
        await deleteDoc(doc(db, "messages", docSnap.id));
      });
    } catch (err) {
      console.error("Error clearing chat:", err);
    }
  };

  if (!user) return <Login onLogin={() => {}} />; // 🔹 show login if not logged in

  return (
    <div className="container mt-5" style={{ maxWidth: "600px" }}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>ChatBox</h2>
        <button
          className="btn btn-outline-danger"
          onClick={() => signOut(auth)}
        >
          Logout
        </button>
      </div>

      <div
        className="border rounded p-3 mb-3"
        style={{ height: "400px", overflowY: "auto", backgroundColor: "black" }}
      >
        {messages.map((msg) => (
          <div key={msg.id} className="mb-3 p-2 bg-light rounded shadow-sm">
            <strong>{msg.email}</strong>
            <p className="mb-1">{msg.text}</p>
            <small className="text-muted">
              {msg.createdAt
                ? new Date(msg.createdAt.seconds * 1000).toLocaleTimeString()
                : "Sending..."}
            </small>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="d-flex">
        <input
          type="text"
          className="form-control me-2"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
        />
        <button type="submit" className="btn btn-primary me-2">
          Send
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={handleClearChat}
        >
          Clear ChatBox
        </button>
      </form>
    </div>
  );
}

export default App;
