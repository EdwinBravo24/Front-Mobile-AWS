"use client"

import { useState, useEffect } from "react"
import io from "socket.io-client"
import Login from "./components/Login"
import Lobby from "./components/Lobby"
import Game from "./components/Game"
import GameOver from "./components/GameOver"

const API_URL = "http://localhost:5000"

function App() {
  const [user, setUser] = useState(null)
  const [socket, setSocket] = useState(null)
  const [gameState, setGameState] = useState("login") // login, lobby, game, gameOver
  const [gameData, setGameData] = useState(null)

  useEffect(() => {
    // Verificar si hay token guardado
    const token = localStorage.getItem("token")
    const userData = localStorage.getItem("userData")

    if (token && userData) {
      setUser(JSON.parse(userData))
      setGameState("lobby")
    }
  }, [])

  useEffect(() => {
    if (user && !socket) {
      console.log("[v0] Creando conexión socket para usuario:", user)
      const newSocket = io(API_URL, {
        forceNew: true,
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        timeout: 10000,
        transports: ["polling", "websocket"],
        upgrade: true,
        rememberUpgrade: false,
      })

      console.log("[v0] Socket creado, intentando conectar...")
      setSocket(newSocket)

      newSocket.on("connect", () => {
        console.log("[v0] ✅ Conectado al servidor con socket ID:", newSocket.id)
        console.log("[v0] Transporte usado:", newSocket.io.engine.transport.name)
        console.log("[v0] Emitiendo join-lobby con datos:", user)
        newSocket.emit("join-lobby", user)
      })

      newSocket.on("connect_error", (error) => {
        console.error("[v0] ❌ Error de conexión:", error)
        console.log("[v0] Intentando reconectar...")
      })

      newSocket.on("disconnect", (reason) => {
        console.log("[v0] 🔌 Desconectado:", reason)
      })

      newSocket.io.on("upgrade", () => {
        console.log("[v0] 🚀 Transporte actualizado a:", newSocket.io.engine.transport.name)
      })

      newSocket.on("lobby-update", (data) => {
        console.log("[v0] Recibido lobby-update en App:", data)
      })

      newSocket.on("game-started", (data) => {
        console.log("Juego iniciado:", data)
        setGameData(data)
        setGameState("game")
      })

      newSocket.on("game-over", (data) => {
        console.log("Juego terminado:", data)
        setGameData(data)
        setGameState("gameOver")
      })

      return () => {
        console.log("[v0] Limpiando socket...")
        newSocket.disconnect()
      }
    }
  }, [user]) // Removed socket from dependencies to prevent infinite loop

  const handleLogin = (userData, token) => {
    setUser(userData)
    localStorage.setItem("token", token)
    localStorage.setItem("userData", JSON.stringify(userData))
    setGameState("lobby")
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem("token")
    localStorage.removeItem("userData")
    if (socket) {
      socket.disconnect()
      setSocket(null)
    }
    setGameState("login")
  }

  const handlePlayAgain = () => {
    setGameState("lobby")
    setGameData(null)
    if (socket) {
      socket.emit("join-lobby", user)
    }
  }

  return (
    <div className="container">
      {gameState === "login" && <Login onLogin={handleLogin} />}

      {gameState === "lobby" && <Lobby socket={socket} user={user} onLogout={handleLogout} />}

      {gameState === "game" && <Game socket={socket} gameData={gameData} user={user} />}

      {gameState === "gameOver" && <GameOver gameData={gameData} user={user} onPlayAgain={handlePlayAgain} />}
    </div>
  )
}

export default App