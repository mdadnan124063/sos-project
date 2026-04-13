import React, { useState, useEffect } from "react";
import "./App.css";

const App = () => {

  const [danger, setDanger] = useState(false);
  const [contacts, setContacts] = useState([
    { name: "Emergency", number: "100" }
  ]);
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [mapLink, setMapLink] = useState("");
  const [called, setCalled] = useState("");

  const [smsStatus, setSmsStatus] = useState("");
  const [tracking, setTracking] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(localStorage.getItem("token") || "");

  const [sosList, setSosList] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem("token");
    if (saved) {
      setToken(saved);
      fetchSOS(saved);
    }
  }, []);

  const fetchSOS = async (tok) => {
    const res = await fetch("http://localhost:5000/api/sos", {
      headers: { Authorization: "Bearer " + tok }
    });
    const data = await res.json();
    if (data.success) setSosList(data.data);
  };

  const deleteSOS = async (id) => {
    await fetch(`http://localhost:5000/api/sos/${id}`, {
      method: "DELETE",
      headers: { Authorization: "Bearer " + token }
    });
    fetchSOS(token);
  };

  const loginUser = async () => {
    const res = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (data.token) {
      setToken(data.token);
      localStorage.setItem("token", data.token);
      fetchSOS(data.token);
      alert("Login Successful 🔥");
    } else {
      alert("Login Failed");
    }
  };

  const logoutUser = () => {
    setToken("");
    localStorage.removeItem("token");
    setDanger(false);
    setMapLink("");
    setCalled("");
    setSmsStatus("");
    setTracking(false);
    if (window.stopSOS) window.stopSOS();
  };

  // 🚨 FINAL DEMO SOS
  const handleSOS = async () => {

    if (window.stopSOS) window.stopSOS();

    setDanger(true);
    setTracking(true);
    setSmsStatus("Sending alert...");

    try {
      new Audio("https://www.soundjay.com/button/beep-01a.mp3").play();

      if (navigator.vibrate) {
        navigator.vibrate([300, 100, 300]);
      }

      if (contacts.length > 0) {
        const number = contacts[0].number;
        setCalled(`📞 Calling ${contacts[0].name} (${number})...`);
      }

      const interval = setInterval(() => {
        navigator.geolocation.getCurrentPosition(async (pos) => {

          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;

          const location = `https://maps.google.com/maps?q=${lat},${lng}`;

          setMapLink(`${location}&output=embed`);
          setSmsStatus("📩 SOS Sent with Live Location");

          await fetch("http://localhost:5000/api/sos", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + token
            },
            body: JSON.stringify({
              contacts,
              location,
              time: new Date().toLocaleString()
            })
          });

          fetchSOS(token);
        });
      }, 10000);

      window.stopSOS = () => clearInterval(interval);

    } catch {
      alert("Location error");
    }
  };

  const resetApp = () => {
    setDanger(false);
    setMapLink("");
    setCalled("");
    setSmsStatus("");
    setTracking(false);
    if (window.stopSOS) window.stopSOS();
  };

  return (
    <div className="container">

      {!token && (
        <div className="card login-card">
          <h1>SheSafe SOS</h1>

          <input placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} />

          <button onClick={loginUser}>Login</button>
        </div>
      )}

      {token && (
        <div className="card app-card">

          <h1>{danger ? "🚨 Emergency Active" : "SheSafe SOS"}</h1>

          <button onClick={logoutUser} className="logout-btn">Logout</button>
          <button onClick={handleSOS} className="sos-btn">SOS</button>

          {danger && (
            <>
              <p>{called}</p>
              <p>{smsStatus}</p>
              {tracking && <p>📡 Live Tracking Active...</p>}
            </>
          )}

          {danger && mapLink && (
            <iframe title="map" src={mapLink} className="map"></iframe>
          )}

          {!danger && (
            <div className="input-box">
              <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
              <input placeholder="Number" value={number} onChange={(e) => setNumber(e.target.value)} />
              <button onClick={() => {
                if (!name || !number) return;
                setContacts([...contacts, { name, number }]);
                setName("");
                setNumber("");
              }}>
                Add
              </button>
            </div>
          )}

          <div className="history">
            <h3>📜 SOS History</h3>

            {sosList.map((item) => (
              <div key={item._id} className="sos-item">
                <p>📍 {item.location}</p>
                <p>⏰ {item.time}</p>
                <button onClick={() => deleteSOS(item._id)}>Delete ❌</button>
              </div>
            ))}
          </div>

          {danger && (
            <button onClick={resetApp} className="reset-btn">
              Back to Normal
            </button>
          )}

        </div>
      )}

    </div>
  );
};

export default App;