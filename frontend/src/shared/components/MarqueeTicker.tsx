const TICKER_ITEMS = [
  "Пушкина, 68 · мастерская и витрина",
  "Калинина, 105/1 · завтраки и горячая кухня",
  "Торты на заказ по всему КМВ",
  "Десерты без приторности",
  "Рейтинг 4.9 на Яндекс.Картах",
  "Кофе без горечи с 08:00",
];

/**
 * Тёплая бесконечная строка на тёмном меловом поясе между Hero и контентом.
 */
export function MarqueeTicker() {
  const repeated = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {repeated.map((text, index) => (
          <span key={`${text}-${index}`} className="marquee-item">
            <span className="marquee-dot" />
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}
