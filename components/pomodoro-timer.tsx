"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Play,
  Pause,
  RotateCcw,
  Coffee,
  Briefcase,
  Circle,
} from "lucide-react";

type TimerMode = "focus" | "shortBreak" | "longBreak";

const TIMER_SETTINGS = {
  focus: 1 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

export default function PomodoroTimer() {
  const [errors, setErrors] = useState<string[]>([]);
  const [timeSettings, setTimeSettings] = useState(TIMER_SETTINGS);
  const [timeSettingsEdit, setTimeSettingsEdit] = useState(TIMER_SETTINGS);
  const [editMode, setEditMode] = useState<boolean>(false);
  const [mode, setMode] = useState<TimerMode>("focus");
  const [timeLeft, setTimeLeft] = useState(TIMER_SETTINGS.focus);
  const [isRunning, setIsRunning] = useState(false);
  const [completedPomodoros, setCompletedPomodoros] = useState(0);

  const totalTime = TIMER_SETTINGS[mode];
  const progress = ((totalTime - timeLeft) / totalTime) * 100;
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsRunning(false);
      if (mode === "focus") {
        setCompletedPomodoros((prev) => prev + 1);
        if ((completedPomodoros + 1) % 4 === 0) {
          setMode("longBreak");
          setTimeLeft(TIMER_SETTINGS.longBreak);
        } else {
          setMode("shortBreak");
          setTimeLeft(TIMER_SETTINGS.shortBreak);
        }
      }
    }

    return () => clearInterval(interval);
  }, [isRunning, timeLeft, mode, completedPomodoros]);

  const toggleTimer = useCallback(() => {
    setIsRunning((prev) => !prev);
  }, []);

  const resetTimer = useCallback(() => {
    setIsRunning(false);
    setTimeLeft(TIMER_SETTINGS[mode]);
  }, [mode]);

  const changeMode = useCallback((newMode: TimerMode) => {
    setMode(newMode);
    setTimeLeft(TIMER_SETTINGS[newMode]);
    setIsRunning(false);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-8">
      {/* Mode selector */}
      <div className="flex items-center justify-center gap-3">
        <Button
          variant={mode === "focus" ? "default" : "secondary"}
          size="lg"
          onClick={() => changeMode("focus")}
          className="gap-2 transition-all duration-300 hover:scale-105"
        >
          <Briefcase className="w-4 h-4" />
          {editMode ? (
            <input
              onChange={(element) =>
                setTimeSettingsEdit((prev) => {
                  prev.focus = Number(element.target) * 60;
                  return prev;
                })
              }
              value={timeSettingsEdit.focus / 60}
              type="number"
            />
          ) : (
            "Foco"
          )}
        </Button>
        <Button
          variant={mode === "shortBreak" ? "default" : "secondary"}
          size="lg"
          onClick={() => changeMode("shortBreak")}
          className="gap-2 transition-all duration-300 hover:scale-105"
        >
          <Coffee className="w-4 h-4" />
          Pausa Curta
        </Button>
        <Button
          variant={mode === "longBreak" ? "default" : "secondary"}
          size="lg"
          onClick={() => changeMode("longBreak")}
          className="gap-2 transition-all duration-300 hover:scale-105"
        >
          <Coffee className="w-4 h-4" />
          Pausa Longa
        </Button>
        <Button
          onClick={() => {
            if (editMode) {
              for (const key in timeSettingsEdit) {
                if (
                  timeSettingsEdit[key as keyof typeof timeSettingsEdit] <= 0
                ) {
                  timeSettingsEdit[key as keyof typeof timeSettingsEdit] =
                    TIMER_SETTINGS[key as keyof typeof TIMER_SETTINGS];
                }
              }
              setTimeSettings(timeSettingsEdit);
            }
            setEditMode((prev) => !prev);
          }}
          className="gap-2 transition-all duration-300 hover:scale-105"
        >
          {" "}
          {editMode ? "Salvar" : "Editar Tempos"}
        </Button>
      </div>

      {/* Timer card */}
      <Card className="relative overflow-hidden border-2 shadow-2xl">
        {/* Progress bar background */}
        <div
          className="absolute inset-0 bg-primary/10 transition-all duration-1000 ease-linear"
          style={{ clipPath: `inset(${100 - progress}% 0 0 0)` }}
        />

        <div className="relative p-12 md:p-16 flex flex-col items-center justify-center space-y-8">
          {/* Timer display */}
          <div className="relative">
            <svg
              className="w-64 h-64 md:w-80 md:h-80 -rotate-90"
              viewBox="0 0 200 200"
            >
              {/* Background circle */}
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-muted opacity-20"
              />
              {/* Progress circle */}
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeDasharray={`${2 * Math.PI * 90}`}
                strokeDashoffset={`${2 * Math.PI * 90 * (1 - progress / 100)}`}
                strokeLinecap="round"
                className="text-primary transition-all duration-1000 ease-linear"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <h1 className="text-6xl md:text-7xl font-mono font-bold tracking-tight text-foreground">
                {formatTime(timeLeft)}
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mt-2 font-medium">
                {mode === "focus" && "Hora de focar!"}
                {mode === "shortBreak" && "Pausa curta"}
                {mode === "longBreak" && "Pausa longa"}
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-4">
            <Button
              size="lg"
              onClick={toggleTimer}
              className="w-24 h-24 rounded-full shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl"
            >
              {isRunning ? (
                <Pause className="w-8 h-8" />
              ) : (
                <Play className="w-8 h-8 ml-1" />
              )}
            </Button>
            <Button
              size="lg"
              variant="secondary"
              onClick={resetTimer}
              className="w-16 h-16 rounded-full shadow-lg transition-all duration-300 hover:scale-110"
            >
              <RotateCcw className="w-6 h-6" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Stats */}
      <div className="flex items-center justify-center gap-6 text-center">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground font-medium">
            Pomodoros Completados
          </p>
          <div className="flex items-center justify-center gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Circle
                key={i}
                className={`w-3 h-3 transition-all duration-300 ${
                  i < completedPomodoros % 4
                    ? "fill-primary text-primary"
                    : "text-muted"
                }`}
              />
            ))}
            <span className="text-center text-2xl font-bold ml-2 text-foreground">
              {completedPomodoros}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
