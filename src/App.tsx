import { useState, type FormEvent } from 'react';
import { COLUMNS, type Card } from './types';
import './App.css';

function App() {
  const [cards, setCards] = useState<Card[]>([]);
  const [title, setTitle] = useState('');

  function addCard(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const newCard: Card = {
      id: crypto.randomUUID(),
      title: title.trim(),
      columnId: 'todo',
      order: Date.now(),
    };
    setCards([...cards, newCard]);
    setTitle('');
  }

  function moveCard(id: string, direction: -1 | 1) {
    setCards(
      cards.map((card) => {
        if (card.id !== id) return card;
        const index = COLUMNS.findIndex((c) => c.id === card.columnId);
        const next = COLUMNS[index + direction];
        return next ? { ...card, columnId: next.id } : card;
      })
    );
  }

  function deleteCard(id: string) {
    setCards(cards.filter((card) => card.id !== id));
  }

  return (
    <div className="app">
      <h1>LiveBoard</h1>

      <form className="add-form" onSubmit={addCard}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New task..."
          maxLength={80}
        />
        <button type="submit">Add</button>
      </form>

      <div className="board">
        {COLUMNS.map((column) => {
          const columnCards = cards
            .filter((card) => card.columnId === column.id)
            .sort((a, b) => a.order - b.order);

          return (
            <section key={column.id} className="column">
              <h2>
                {column.title} <span className="count">{columnCards.length}</span>
              </h2>

              {columnCards.map((card) => (
                <div key={card.id} className="card">
                  <p>{card.title}</p>
                  <div className="card-actions">
                    <button onClick={() => moveCard(card.id, -1)} aria-label="Move left">◀</button>
                    <button onClick={() => moveCard(card.id, 1)} aria-label="Move right">▶</button>
                    <button onClick={() => deleteCard(card.id)} aria-label="Delete card">🗑️</button>
                  </div>
                </div>
              ))}
            </section>
          );
        })}
      </div>
    </div>
  );
}

export default App;