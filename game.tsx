import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type Player = "X" | "O";
type CellValue = Player | null;
type Board = CellValue[];

const WINNING_COMBINATIONS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board: Board): { winner: Player | null; line: number[] } {
  for (const combination of WINNING_COMBINATIONS) {
    const [a, b, c] = combination;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a] as Player, line: combination };
    }
  }
  return { winner: null, line: [] };
}

function checkDraw(board: Board): boolean {
  return board.every((cell) => cell !== null);
}

interface CellProps {
  value: CellValue;
  onClick: () => void;
  isWinning: boolean;
  disabled: boolean;
  index: number;
}

function Cell({ value, onClick, isWinning, disabled, index }: CellProps) {
  const baseClasses =
    "aspect-square flex items-center justify-center text-5xl sm:text-7xl font-bold transition-all duration-200 cursor-pointer select-none rounded-md border-2 border-border focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
  
  const stateClasses = isWinning
    ? "bg-game-win text-game-win-foreground border-game-win"
    : value
    ? "bg-card"
    : "bg-card hover-elevate active-elevate-2";

  const disabledClasses = disabled && !value ? "cursor-not-allowed opacity-50" : "";

  const colorClasses = !isWinning && value === "X" 
    ? "text-player-x" 
    : !isWinning && value === "O" 
    ? "text-player-o" 
    : "";

  return (
    <button
      data-testid={`cell-${index}`}
      className={`${baseClasses} ${stateClasses} ${disabledClasses} ${colorClasses}`}
      onClick={onClick}
      disabled={disabled || value !== null}
      aria-label={value ? `Клетка ${index + 1}: ${value}` : `Клетка ${index + 1}: пустая`}
    >
      {value}
    </button>
  );
}

export default function Game() {
  const [board, setBoard] = useState<Board>(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<Player>("X");
  const [gameResult, setGameResult] = useState<{
    winner: Player | null;
    isDraw: boolean;
    line: number[];
  }>({ winner: null, isDraw: false, line: [] });

  const isGameOver = gameResult.winner !== null || gameResult.isDraw;

  const handleCellClick = useCallback(
    (index: number) => {
      if (board[index] !== null || isGameOver) return;

      const newBoard = [...board];
      newBoard[index] = currentPlayer;
      setBoard(newBoard);

      const { winner, line } = checkWinner(newBoard);
      if (winner) {
        setGameResult({ winner, isDraw: false, line });
      } else if (checkDraw(newBoard)) {
        setGameResult({ winner: null, isDraw: true, line: [] });
      } else {
        setCurrentPlayer(currentPlayer === "X" ? "O" : "X");
      }
    },
    [board, currentPlayer, isGameOver]
  );

  const handleNewGame = useCallback(() => {
    setBoard(Array(9).fill(null));
    setCurrentPlayer("X");
    setGameResult({ winner: null, isDraw: false, line: [] });
  }, []);

  const getStatusMessage = () => {
    if (gameResult.winner) {
      return (
        <span className="flex items-center justify-center gap-2">
          Победитель:{" "}
          <span
            className={
              gameResult.winner === "X"
                ? "text-player-x"
                : "text-player-o"
            }
          >
            {gameResult.winner}
          </span>
        </span>
      );
    }
    if (gameResult.isDraw) {
      return "Ничья!";
    }
    return (
      <span className="flex items-center justify-center gap-2">
        Сейчас ходит:{" "}
        <span
          className={
            currentPlayer === "X"
              ? "text-player-x"
              : "text-player-o"
          }
        >
          {currentPlayer}
        </span>
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md flex flex-col items-center gap-6">
        <header className="text-center">
          <h1
            data-testid="text-title"
            className="text-4xl sm:text-5xl font-bold text-foreground mb-2"
          >
            Крестики-нолики
          </h1>
          <p className="text-muted-foreground text-base">
            Классическая игра для двоих
          </p>
        </header>

        <div
          data-testid="text-status"
          className="text-xl sm:text-2xl font-semibold text-foreground"
          aria-live="polite"
          aria-atomic="true"
        >
          {getStatusMessage()}
        </div>

        <Card className="p-1 sm:p-1.5 w-full max-w-xs sm:max-w-sm">
          <div
            data-testid="game-board"
            className="grid grid-cols-3 gap-1 sm:gap-1.5"
          >
            {board.map((value, index) => (
              <Cell
                key={index}
                index={index}
                value={value}
                onClick={() => handleCellClick(index)}
                isWinning={gameResult.line.includes(index)}
                disabled={isGameOver}
              />
            ))}
          </div>
        </Card>

        <Button
          data-testid="button-new-game"
          onClick={handleNewGame}
          size="lg"
          className="px-8"
        >
          Сыграть ещё раз
        </Button>
      </div>
    </div>
  );
}
