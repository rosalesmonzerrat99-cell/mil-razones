import { useEffect, useState } from "react";
import { AppSettings } from "../types";
import { Clock } from "lucide-react";

interface CounterProps {
  settings: AppSettings;
}

interface TimeDiff {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export default function Counter({ settings }: CounterProps) {
  const [time, setTime] = useState<TimeDiff>({
    years: 0,
    months: 0,
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const calculateTime = () => {
      const startDate = new Date(settings.startDate);
      const now = new Date();
      
      let diffMs = now.getTime() - startDate.getTime();
      if (diffMs < 0) diffMs = 0;

      // Cálculo de fecha preciso
      let tempDate = new Date(startDate.getTime());
      
      let years = now.getFullYear() - startDate.getFullYear();
      let months = now.getMonth() - startDate.getMonth();
      let days = now.getDate() - startDate.getDate();

      if (days < 0) {
        // Obtener días del mes anterior
        const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
        days += prevMonth;
        months -= 1;
      }
      
      if (months < 0) {
        months += 12;
        years -= 1;
      }

      // Restante en horas, minutos, segundos
      const hours = now.getHours() - startDate.getHours();
      const minutes = now.getMinutes() - startDate.getMinutes();
      const seconds = now.getSeconds() - startDate.getSeconds();

      let finalHours = hours;
      let finalMinutes = minutes;
      let finalSeconds = seconds;

      if (finalSeconds < 0) {
        finalSeconds += 60;
        finalMinutes -= 1;
      }
      if (finalMinutes < 0) {
        finalMinutes += 60;
        finalHours -= 1;
      }
      if (finalHours < 0) {
        finalHours += 24;
        // Los días ya se ajustaron arriba aproximadamente, pero afinamos horas/minutos/segundos
      }

      setTime({
        years: Math.max(0, years),
        months: Math.max(0, months),
        days: Math.max(0, days),
        hours: Math.max(0, finalHours),
        minutes: Math.max(0, finalMinutes),
        seconds: Math.max(0, finalSeconds),
      });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [settings.startDate]);

  const pad = (num: number) => num.toString().padStart(2, "0");

  return (
    <section className="glass-card rounded-2xl p-6 border-white/5 relative overflow-hidden mb-8" id="counter-section">
      <div className="absolute -right-10 -top-10 w-40 h-40 bg-rose-500/10 blur-[80px] rounded-full"></div>
      
      <h3 className="font-sans text-xs tracking-wider text-rose-300/70 mb-6 flex items-center gap-2 font-semibold uppercase">
        <Clock className="w-4 h-4 text-rose-400" />
        TIEMPO JUNTOS
      </h3>
      
      <div className="grid grid-cols-3 gap-4 text-center">
        {/* Años */}
        <div className="flex flex-col bg-white/[0.02] py-3 rounded-xl border border-white/[0.03]">
          <span className="font-serif text-4xl font-bold text-rose-300" id="counter-years">
            {pad(time.years)}
          </span>
          <span className="font-sans text-[10px] text-gray-400 uppercase tracking-widest mt-1 font-medium">
            Años
          </span>
        </div>

        {/* Meses */}
        <div className="flex flex-col bg-white/[0.02] py-3 rounded-xl border border-white/[0.03]">
          <span className="font-serif text-4xl font-bold text-rose-300" id="counter-months">
            {pad(time.months)}
          </span>
          <span className="font-sans text-[10px] text-gray-400 uppercase tracking-widest mt-1 font-medium">
            Meses
          </span>
        </div>

        {/* Días */}
        <div className="flex flex-col bg-white/[0.02] py-3 rounded-xl border border-white/[0.03]">
          <span className="font-serif text-4xl font-bold text-rose-300" id="counter-days">
            {pad(time.days)}
          </span>
          <span className="font-sans text-[10px] text-gray-400 uppercase tracking-widest mt-1 font-medium">
            Días
          </span>
        </div>

        {/* Precisión */}
        <div className="col-span-3 grid grid-cols-3 mt-4 pt-4 border-t border-white/5 gap-2">
          <div className="flex flex-col">
            <span className="font-serif text-xl font-semibold text-gray-200" id="counter-hours">
              {pad(time.hours)}
            </span>
            <span className="font-sans text-[9px] text-gray-500 uppercase">Horas</span>
          </div>
          
          <div className="flex flex-col">
            <span className="font-serif text-xl font-semibold text-gray-200" id="counter-minutes">
              {pad(time.minutes)}
            </span>
            <span className="font-sans text-[9px] text-gray-500 uppercase">Minutos</span>
          </div>
          
          <div className="flex flex-col">
            <span className="font-serif text-xl font-semibold text-rose-400 animate-pulse" id="counter-seconds">
              {pad(time.seconds)}
            </span>
            <span className="font-sans text-[9px] text-gray-500 uppercase">Segundos</span>
          </div>
        </div>
      </div>
    </section>
  );
}
