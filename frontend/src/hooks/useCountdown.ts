import { useEffect, useState } from "react";

export interface CountdownTime {
  hours: number;
  minutes: number;
  seconds: number;
}

function getTimeUntilMidnight(): CountdownTime {
  const now = new Date();

  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);

  const totalSeconds = Math.max(
    0,
    Math.floor((midnight.getTime() - now.getTime()) / 1000)
  );

  return {
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export default function useCountdown(): CountdownTime {
  const [time, setTime] = useState<CountdownTime>(
    getTimeUntilMidnight
  );

  useEffect(() => {
    const updateCountdown = () => {
      setTime(getTimeUntilMidnight());
    };

    updateCountdown();

    const intervalId = window.setInterval(updateCountdown, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  return time;
}