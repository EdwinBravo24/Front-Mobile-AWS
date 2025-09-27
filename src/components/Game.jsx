"use client"

import { useState, useEffect } from "react"

function Game({ socket, gameData, user }) {
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [selectedAnswer, setSelectedAnswer] = useState(null)
  const [timeLeft, setTimeLeft] = useState(15)
  const [round, setRound] = useState(1)
  const [showResults, setShowResults] = useState(false)
  const [isEliminated, setIsEliminated] = useState(false)

  useEffect(() => {
    if (socket) {
      socket.on("new-question", (questionData) => {
        console.log("Nueva pregunta recibida:", questionData)
        setCurrentQuestion(questionData)
        setSelectedAnswer(null)
        setTimeLeft(15)
        setRound(questionData.round)
        setShowResults(false)
      })

      socket.on("question-results", (results) => {
        console.log("Resultados de la pregunta:", results)
        setShowResults(true)

        // Verificar si el jugador fue eliminado
        if (results.eliminatedPlayers?.includes(user.id)) {
          setIsEliminated(true)
        }
      })

      socket.on("player-eliminated", (data) => {
        if (data.playerId === user.id) {
          setIsEliminated(true)
        }
      })

      return () => {
        socket.off("new-question")
        socket.off("question-results")
        socket.off("player-eliminated")
      }
    }
  }, [socket, user])

  useEffect(() => {
    if (timeLeft > 0 && currentQuestion && !showResults) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1)
      }, 1000)
      return () => clearTimeout(timer)
    } else if (timeLeft === 0 && selectedAnswer === null) {
      // Tiempo agotado sin respuesta
      handleAnswerSubmit(null)
    }
  }, [timeLeft, currentQuestion, showResults, selectedAnswer])

  const handleAnswerSelect = (answerIndex) => {
    if (selectedAnswer === null && !showResults) {
      setSelectedAnswer(answerIndex)
      handleAnswerSubmit(answerIndex)
    }
  }

  const handleAnswerSubmit = (answerIndex) => {
    if (socket && currentQuestion) {
      socket.emit("submit-answer", {
        questionId: currentQuestion.id,
        answer: answerIndex,
        round: round,
      })
    }
  }

  if (isEliminated) {
    return (
      <div className="card game-over">
        <h2 className="game-over-title eliminated">¡Has sido eliminado!</h2>
        <p>Respuesta incorrecta. Mejor suerte la próxima vez.</p>
        <div className="loading" style={{ marginTop: "30px" }}>
          <div className="spinner"></div>
        </div>
        <p style={{ marginTop: "20px", color: "#666" }}>Esperando que termine la partida...</p>
      </div>
    )
  }

  if (!currentQuestion) {
    return (
      <div className="card">
        <div className="loading">
          <div className="spinner"></div>
        </div>
        <p style={{ textAlign: "center", marginTop: "20px" }}>Esperando la primera pregunta...</p>
      </div>
    )
  }

  return (
    <div className="game-container">
      <div className="game-header">
        <div className="round-info">Ronda {round}</div>
        <div className="timer">{timeLeft}s</div>
      </div>

      <div className="question-card">
        <div className="question-text">{currentQuestion.question}</div>

        <div className="options-container">
          {currentQuestion.options.map((option, index) => (
            <button
              key={index}
              className={`option-button ${selectedAnswer === index ? "selected" : ""} ${
                showResults && selectedAnswer === index
                  ? index === currentQuestion.correctAnswer
                    ? "correct"
                    : "incorrect"
                  : ""
              }`}
              onClick={() => handleAnswerSelect(index)}
              disabled={selectedAnswer !== null || showResults}
            >
              {option}
            </button>
          ))}
        </div>

        {selectedAnswer !== null && !showResults && (
          <div style={{ textAlign: "center", marginTop: "20px", color: "#667eea" }}>
            Respuesta enviada. Esperando otros jugadores...
          </div>
        )}
      </div>
    </div>
  )
}

export default Game
