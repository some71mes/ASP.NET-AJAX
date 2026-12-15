
import { useEffect, useRef, useState } from 'react';
import './App.css';

const STORAGE_KEY = 'reaction-game-results-v1';

function readResults() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved)
      ? saved.filter((n) => Number.isFinite(n) && n > 0)
      : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [results, setResults] = useState(readResults);
  const [phase, setPhase] = useState('idle');
  const [current, setCurrent] = useState(null);
  const [countdownText, setCountdownText] = useState('Нажми, чтобы начать');

  const startTime = useRef(0);
  const timeoutRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
  }, [results]);

  useEffect(() => {
    return () => clearTimeout(timeoutRef.current);
  }, []);

  const average = results.length
    ? Math.round(results.reduce((sum, value) => sum + value, 0) / results.length)
    : null;

  const best = results.length ? Math.min(...results) : null;
  const last = results.length ? results[0] : null;

  function startRound() {
    clearTimeout(timeoutRef.current);

    setCurrent(null);
    setPhase('waiting');
    setCountdownText('Жди зелёного сигнала...');

    const delay = 1600 + Math.random() * 3400;

    timeoutRef.current = setTimeout(() => {
      startTime.current = performance.now();
      setPhase('ready');
      setCountdownText('ЖМИ!');
    }, delay);
  }

  function handleArenaClick() {
    if (phase === 'idle' || phase === 'result' || phase === 'early') {
      startRound();
      return;
    }

    if (phase === 'waiting') {
      clearTimeout(timeoutRef.current);
      setPhase('early');
      setCountdownText('Слишком рано!');
      return;
    }

    if (phase === 'ready') {
      const elapsed = Math.round(performance.now() - startTime.current);

      setCurrent(elapsed);
      setResults((previous) => [elapsed, ...previous]);
      setPhase('result');
      setCountdownText('Отличная реакция!');
    }
  }

  function clearHistory() {
    setResults([]);
    setCurrent(null);
    setPhase('idle');
    setCountdownText('Нажми, чтобы начать');
    clearTimeout(timeoutRef.current);
  }

  const arenaClass = `arena arena--${phase}`;

  return (
    <main className="app-shell">

      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-mark">⚡</span>
          <span>
            reaction<span className="brand-light">.game</span>
          </span>
        </a>

        <div className="topbar-note">
          <span className="live-dot"></span>
          ТРЕНИРОВКА РЕАКЦИИ
        </div>
      </header>

      <section className="hero">
        <div className="eyebrow">
          <span></span>
          ПРОВЕРЬ СЕБЯ
        </div>

        <h1>
          Насколько быстрая
          <br />
          <span>твоя реакция?</span>
        </h1>

        <p className="subtitle">
          Дождись зелёного сигнала и нажми на поле как можно быстрее.
        </p>
      </section>

      <section className="game-layout">

        <div className="game-column">

          <div className="section-heading">
            <div>
              <span className="section-kicker">ТЕСТ № 01</span>
              <h2>Тест на реакцию</h2>
            </div>

            <div className="round-chip">
              ◉ {results.length} раундов
            </div>
          </div>

          <button
            className={arenaClass}
            onClick={handleArenaClick}
            type="button"
          >
            <span className="arena-orbit orbit-one"></span>
            <span className="arena-orbit orbit-two"></span>

            <span className="arena-content">

              <span className="arena-icon">
                {phase === 'ready' && '⚡'}
                {phase === 'waiting' && '⌛'}
                {phase === 'early' && '✕'}
                {phase === 'result' && '🏆'}
                {phase === 'idle' && '◎'}
              </span>

              <span className="arena-title">
                {countdownText}
              </span>

              <span className="arena-description">
                {phase === 'idle' && 'Нажми на поле, чтобы запустить раунд'}
                {phase === 'waiting' && 'Не нажимай, пока поле не станет зелёным'}
                {phase === 'ready' && 'СЕЙЧАС! Нажми как можно быстрее'}
                {phase === 'result' && 'Нажми, чтобы попробовать ещё раз'}
                {phase === 'early' && 'Ты нажал до сигнала. Попробуй ещё раз'}
              </span>

              {phase === 'result' && (
                <span className="result-number">
                  {current}
                  <small>мс</small>
                </span>
              )}

            </span>

            <span className="arena-bottom">
              {phase === 'waiting'
                ? 'ОЖИДАНИЕ СИГНАЛА'
                : phase === 'ready'
                  ? 'СИГНАЛ АКТИВЕН'
                  : 'ИНТЕРАКТИВНАЯ ЗОНА'}
            </span>
          </button>

          <div className="instruction-row">
            <span className="instruction-number">01</span>
            <p>
              <b>Нажми на поле</b> — начнётся случайное ожидание.
            </p>

            <span className="instruction-line"></span>

            <span className="instruction-number">02</span>
            <p>
              <b>Увидел зелёный?</b> Жми максимально быстро.
            </p>
          </div>

        </div>

        <aside className="stats-column">

          <div className="stats-heading">
            <div>
              <span className="section-kicker">ТВОИ ПОКАЗАТЕЛИ</span>
              <h2>Статистика</h2>
            </div>

            <span className="stats-icon">◈</span>
          </div>

          <div className="stat-card stat-card--featured">
            <div className="stat-label">
              🏆 ЛУЧШИЙ РЕЗУЛЬТАТ
            </div>

            <div className="stat-value">
              {best ?? '—'}
              <small>{best !== null ? 'мс' : 'пока нет'}</small>
            </div>

            <div className="stat-foot">
              Твой самый быстрый раунд
            </div>
          </div>

          <div className="stat-grid">

            <div className="stat-card">
              <div className="stat-label">
                ◷ ПОСЛЕДНИЙ
              </div>

              <div className="stat-value stat-value--small">
                {last ?? '—'}
                <small>{last !== null ? 'мс' : '—'}</small>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-label">
                ◉ СРЕДНЕЕ
              </div>

              <div className="stat-value stat-value--small">
                {average ?? '—'}
                <small>{average !== null ? 'мс' : '—'}</small>
              </div>
            </div>

          </div>

          <div className="tip-card">
            <span className="tip-icon">⚡</span>

            <div>
              <b>Небольшой совет</b>
              <p>
                Смотри на центр поля и не пытайся угадать момент сигнала.
              </p>
            </div>
          </div>

        </aside>

      </section>

      <section className="history-section">

        <div className="history-header">

          <div className="history-title">
            <span className="history-icon">◷</span>

            <div>
              <span className="section-kicker">ТВОЙ ПРОГРЕСС</span>
              <h2>История результатов</h2>
            </div>
          </div>

          <button
            className="clear-button"
            onClick={clearHistory}
            disabled={!results.length}
          >
            ↻ Очистить историю
          </button>

        </div>

        {results.length ? (

          <div className="history-table">

            <div className="history-row history-row--head">
              <span>РАУНД</span>
              <span>ВРЕМЯ РЕАКЦИИ</span>
              <span>ОЦЕНКА</span>
            </div>

            {results.map((value, index) => (

              <div className="history-row" key={`${index}-${value}`}>

                <span className="round-number">
                  #{String(results.length - index).padStart(2, '0')}
                </span>

                <span className="history-time">
                  {value}
                  <small>мс</small>
                </span>

                <span
                  className={`rating ${
                    value < 200
                      ? 'rating--fast'
                      : value < 300
                        ? 'rating--good'
                        : 'rating--normal'
                  }`}
                >
                  {value < 200
                    ? 'Молниеносно'
                    : value < 300
                      ? 'Отлично'
                      : 'Можно быстрее'}
                </span>

              </div>

            ))}

          </div>

        ) : (

          <div className="empty-history">
            <span className="empty-icon">◷</span>

            <b>Пока нет результатов</b>

            <p>
              Пройди первый раунд — здесь появится история твоих попыток.
            </p>
          </div>

        )}

      </section>

      <footer className="footer">
        <span>
          REACTION.GAME
          <span className="footer-muted"> / ТРЕНИРУЙ СКОРОСТЬ</span>
        </span>

        <span>
          Результаты сохраняются автоматически на этом устройстве
        </span>
      </footer>

    </main>
  );
}
