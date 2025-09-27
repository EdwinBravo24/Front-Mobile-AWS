"use client"

import { useState, useEffect } from "react"

function Lobby({ socket, user, onLogout }) {
  const [playersWaiting, setPlayersWaiting] = useState(0)

  useEffect(() => {
    console.log("[v0] Lobby useEffect - socket:", socket, "user:", user)

    if (socket) {
      socket.on("lobby-update", (data) => {
        console.log("[v0] Recibido lobby-update:", data)
        setPlayersWaiting(data.playersWaiting)
      })

      socket.emit("request-dashboard-update")

      return () => {
        socket.off("lobby-update")
      }
    }
  }, [socket])

  return (
    <div className="card lobby">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
        <h2 className="lobby-title">Bienvenido, {user?.username}</h2>
        <button
          onClick={onLogout}
          style={{
            background: "#e74c3c",
            color: "white",
            border: "none",
            padding: "8px 16px",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          Salir
        </button>
      </div>

      <div className="waiting-text">Esperando jugadores para iniciar la partida...</div>

      <div className="players-count">{playersWaiting}/5</div>

      <div style={{ color: "#666", fontSize: "14px" }}>
        La partida comenzará automáticamente cuando se conecten 5 jugadores
      </div>

      <div className="loading" style={{ marginTop: "30px" }}>
        <div className="spinner"></div>
      </div>
    </div>
  )
}

export default Lobby
