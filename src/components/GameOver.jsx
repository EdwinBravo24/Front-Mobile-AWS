"use client"

function GameOver({ gameData, user, onPlayAgain }) {
  const isWinner = gameData?.winner?.id === user?.id

  return (
    <div className="card game-over">
      <h2 className={`game-over-title ${isWinner ? "winner" : "eliminated"}`}>
        {isWinner ? "¡Felicitaciones!" : "Fin del juego"}
      </h2>

      <div style={{ fontSize: "1.2rem", marginBottom: "30px" }}>
        {isWinner ? (
          <>
            <p>¡Eres el ganador de esta partida!</p>
            <p style={{ marginTop: "10px", color: "#27ae60" }}>🏆 ¡Excelente trabajo!</p>
          </>
        ) : (
          <>
            <p>
              El ganador es: <strong>{gameData?.winner?.username}</strong>
            </p>
            <p style={{ marginTop: "10px", color: "#666" }}>¡Mejor suerte la próxima vez!</p>
          </>
        )}
      </div>

      <div style={{ marginBottom: "30px", padding: "20px", background: "#f8f9fa", borderRadius: "10px" }}>
        <h3 style={{ marginBottom: "15px", color: "#333" }}>Estadísticas de la partida</h3>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
          <span>Jugadores iniciales:</span>
          <span>
            <strong>5</strong>
          </span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
          <span>Rondas jugadas:</span>
          <span>
            <strong>{gameData?.totalRounds || "N/A"}</strong>
          </span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span>Tu posición:</span>
          <span>
            <strong>{isWinner ? "1º" : "Eliminado"}</strong>
          </span>
        </div>
      </div>

      <button className="button" onClick={onPlayAgain}>
        Jugar de nuevo
      </button>
    </div>
  )
}

export default GameOver
