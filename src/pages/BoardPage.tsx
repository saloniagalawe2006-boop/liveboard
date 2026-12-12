import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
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
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDoc,
    onSnapshot,
    setDoc,
    updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../AuthContext';
import { COLUMNS, type Card, type ColumnId } from '../types';
import { orderBetween } from '../order';
import Column from '../components/Column';
import CardItem from '../components/CardItem';

type Status = 'loading' | 'ready' | 'missing';

function BoardPage() {
    const { boardId } = useParams<{ boardId: string }>();
    const { user } = useAuth();
    const uid = user?.uid;

    const [status, setStatus] = useState<Status>('loading');
    const [boardTitle, setBoardTitle] = useState('');
    const [cards, setCards] = useState<Card[]>([]);
    const [title, setTitle] = useState('');
    const [activeId, setActiveId] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState('');

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor)
    );

    // 1) Board ki info + "My boards" mein add
    useEffect(() => {
        if (!boardId || !uid) return;
        const id = boardId;
        const myId = uid;
        let cancelled = false;

        async function loadBoard() {
            try {
                const snap = await getDoc(doc(db, 'boards', id));
                if (cancelled) return;
                if (!snap.exists()) {
                    setStatus('missing');
                    return;
                }
                const t = String(snap.data().title ?? 'Untitled');
                setBoardTitle(t);
                setStatus('ready');
                await setDoc(
                    doc(db, 'users', myId, 'boards', id),
                    { title: t },
                    { merge: true }
                );
            } catch (err) {
                console.error(err);
                if (!cancelled) setError('Could not open this board.');
            }
        }
        loadBoard();
        return () => {
            cancelled = true;
        };
    }, [boardId, uid]);

    // 2) Cards ka realtime listener
    useEffect(() => {
        if (!boardId) return;
        return onSnapshot(
            collection(db, 'boards', boardId, 'cards'),
            (snap) => {
                setCards(
                    snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Card, 'id'>) }))
                );
            },
            (err) => {
                console.error(err);
                setError('Could not load cards.');
            }
        );
    }, [boardId]);

    const activeCard = cards.find((c) => c.id === activeId) ?? null;

    async function addCard(e: FormEvent) {
        e.preventDefault();
        const text = title.trim();
        if (!text || !boardId || !uid) return;
        setTitle('');
        try {
            const last = cards
                .filter((c) => c.columnId === 'todo')
                .sort((a, b) => a.order - b.order)
                .at(-1);

            await addDoc(collection(db, 'boards', boardId, 'cards'), {
                title: text,
                columnId: 'todo',
                order: orderBetween(last, undefined),
                createdBy: uid,
            });
        } catch (err) {
            console.error(err);
            setError('Could not add the card.');
        }
    }

    async function deleteCard(id: string) {
        if (!boardId) return;
        try {
            await deleteDoc(doc(db, 'boards', boardId, 'cards', id));
        } catch (err) {
            console.error(err);
            setError('Could not delete the card.');
        }
    }

    function handleDragStart(event: DragStartEvent) {
        setActiveId(String(event.active.id));
    }

    async function handleDragEnd(event: DragEndEvent) {
        setActiveId(null);
        const { active, over } = event;
        if (!over || !boardId) return;

        const card = cards.find((c) => c.id === active.id);
        if (!card) return;

        const overId = String(over.id);
        const overCard = cards.find((c) => c.id === overId);

        // Kahan gira: kisi card pe, ya khaali column pe
        const targetColumn: ColumnId = overCard
            ? overCard.columnId
            : (overId as ColumnId);

        // Target column ke cards (moved card ke bina), order se
        const siblings = cards
            .filter((c) => c.columnId === targetColumn && c.id !== card.id)
            .sort((a, b) => a.order - b.order);

        let before: Card | undefined;
        let after: Card | undefined;

        if (overCard && overCard.id !== card.id) {
            const i = siblings.findIndex((c) => c.id === overCard.id);
            const fullList = cards
                .filter((c) => c.columnId === targetColumn)
                .sort((a, b) => a.order - b.order);
            const oldIndex = fullList.findIndex((c) => c.id === card.id);
            const overIndexInFull = fullList.findIndex((c) => c.id === overCard.id);

            // Same column mein neeche khinchne par over card ke BAAD, upar khinchne par pehle
            const movingDown =
                card.columnId === targetColumn && oldIndex < overIndexInFull;
            if (movingDown) {
                before = siblings[i];
                after = siblings[i + 1];
            } else {
                before = siblings[i - 1];
                after = siblings[i];
            }
        } else {
            // Khaali jagah ya column pe: sabse neeche
            before = siblings.at(-1);
            after = undefined;
        }

        const newOrder = orderBetween(before, after);
        if (card.columnId === targetColumn && card.order === newOrder) return;

        try {
            await updateDoc(doc(db, 'boards', boardId, 'cards', card.id), {
                columnId: targetColumn,
                order: newOrder,
            });
        } catch (err) {
            console.error(err);
            setError('Could not move the card.');
        }
    }

    async function copyLink() {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    if (status === 'loading') return <p className="center">Loading board...</p>;
    if (status === 'missing') {
        return (
            <div className="app narrow">
                <p>This board does not exist.</p>
                <Link to="/">Back to my boards</Link>
            </div>
        );
    }

    return (
        <div className="app">
            <div className="topbar">
                <div>
                    <Link to="/">← My boards</Link>
                    <h1>{boardTitle}</h1>
                </div>
                <button onClick={copyLink}>
                    {copied ? 'Link copied ✅' : '🔗 Share link'}
                </button>
            </div>

            {error && <p className="error">{error}</p>}

            <form className="add-form" onSubmit={addCard}>
                <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="New task..."
                    maxLength={80}
                />
                <button type="submit" className="primary">
                    Add
                </button>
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
                                cardIds={columnCards.map((c) => c.id)}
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

export default BoardPage;