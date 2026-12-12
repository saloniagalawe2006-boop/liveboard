import { useState, type FormEvent } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { COLUMNS, type Card, type ColumnId } from './types';
import Column from './components/Column';
import CardItem from './components/CardItem';
import './App.css';

function App() {
  const [cards, setCards] = useState<Card[]>([]);
  const [title, setTitle] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  );

  const activeCard = cards.find((c) => c.id === activeId) ?? null;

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

  function deleteCard(id: string) {
    setCards(cards.filter((card) => card.id !== id));
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const newColumn = over.id as ColumnId;
    setCards(
      cards.map((card) =>
        card.id === active.id && card.columnId !== newColumn
          ? { ...card, columnId: newColumn, order: Date.now() }
          : card
      )
    );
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

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        <div className="board">
          {COLUMNS.map((column) => {
            const columnCards = cards
              .filter((card) => card.columnId === column.id)
              .sort((a, b) => a.order - b.order);

            return (
              <Column
                key={column.id}
                id={column.id}
                title={column.title}
                count={columnCards.length}
              >
                {columnCards.map((card) => (
                  <CardItem key={card.id} card={card} onDelete={deleteCard} />
                ))}
              </Column>
            );
          })}
        </div>

        <DragOverlay>
          {activeCard ? (
            <div className="card overlay">
              <p>{activeCard.title}</p>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}

export default App;