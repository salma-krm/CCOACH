import { useState, useEffect } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ReservationTimerProps {
  expiresAt: string;
  onExpired?: () => void;
  className?: string;
}

export function ReservationTimer({ expiresAt, onExpired, className }: ReservationTimerProps) {
  const [timeLeft, setTimeLeft] = useState(() => calculateTimeLeft(expiresAt));

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = calculateTimeLeft(expiresAt);
      setTimeLeft(remaining);
      if (remaining.total <= 0) {
        clearInterval(interval);
        onExpired?.();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAt, onExpired]);

  if (timeLeft.total <= 0) {
    return (
      <div className={cn('flex items-center gap-2 text-red-500 bg-red-500/10 rounded-lg px-3 py-2', className)}>
        <AlertTriangle className="h-4 w-4" />
        <span className="text-sm font-medium">Réservation expirée</span>
      </div>
    );
  }

  const isUrgent = timeLeft.total < 120000; // less than 2 minutes

  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-lg px-3 py-2',
        isUrgent
          ? 'text-red-500 bg-red-500/10 animate-pulse'
          : 'text-amber-500 bg-amber-500/10',
        className
      )}
    >
      <Clock className="h-4 w-4" />
      <span className="text-sm font-medium">
        Stock réservé : {formatTime(timeLeft.minutes)}:{formatTime(timeLeft.seconds)}
      </span>
    </div>
  );
}

function calculateTimeLeft(expiresAt: string) {
  const total = new Date(expiresAt).getTime() - Date.now();
  return {
    total: Math.max(0, total),
    minutes: Math.max(0, Math.floor((total / 1000 / 60) % 60)),
    seconds: Math.max(0, Math.floor((total / 1000) % 60)),
  };
}

function formatTime(n: number) {
  return String(n).padStart(2, '0');
}
