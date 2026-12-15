import type { ChartDay } from "@/lib/progress";
import styles from "../progreso.module.css";

const WEEKDAYS = ["D", "L", "M", "X", "J", "V", "S"];
const longDay = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

const date = (day: string) => new Date(`${day}T00:00:00Z`);

/** Tope redondo del eje, para que las marcas sean fáciles de leer. */
function axisMax(minutes: number) {
  return [10, 20, 30, 60, 120, 240, 480].find((value) => value >= minutes) ?? Math.ceil(minutes / 240) * 240;
}

/** Minutos por día. El dibujo se oculta a los lectores de pantalla: la tabla dice lo mismo. */
export function ActivityChart({ days, monthly }: { days: ChartDay[]; monthly: boolean }) {
  const max = axisMax(Math.max(...days.map((day) => day.minutes)));
  return (
    <>
      <div className={styles.chart} data-monthly={monthly || undefined} aria-hidden="true">
        <div className={styles.axis}>
          <span>{max} min</span>
          <span>{max / 2}</span>
          <span>0</span>
        </div>
        <div className={styles.plot}>
          {days.map((day) => (
            <div key={day.day} className={styles.column} data-today={day.isToday || undefined}>
              {day.minutes > 0 && <i style={{ height: `${(day.minutes / max) * 100}%` }} />}
              {!day.isFuture && (
                <span className={styles.tip}>
                  <strong>{day.minutes} min</strong>
                  {longDay.format(date(day.day))}
                </span>
              )}
            </div>
          ))}
        </div>
        <div className={styles.labels}>
          {days.map((day) => {
            const number = date(day.day).getUTCDate();
            const visible = !monthly || number === 1 || number % 5 === 0;
            return (
              <span key={day.day} data-today={day.isToday || undefined}>
                {visible && (monthly ? number : WEEKDAYS[date(day.day).getUTCDay()])}
              </span>
            );
          })}
        </div>
      </div>
      <details className={styles.more}>
        <summary>Ver en una tabla</summary>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Día</th>
              <th scope="col">Minutos</th>
            </tr>
          </thead>
          <tbody>
            {days
              .filter((day) => !day.isFuture)
              .map((day) => (
                <tr key={day.day}>
                  <th scope="row">
                    {longDay.format(date(day.day))}
                    {day.isToday && " (hoy)"}
                  </th>
                  <td>{day.minutes}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </details>
    </>
  );
}
