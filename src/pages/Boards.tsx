import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    collection,
    doc,
    onSnapshot,
    serverTimestamp,
    writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../AuthContext';

type BoardSummary = { id: string; title: string };

function Boards() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [boards, setBoards] = useState<BoardSummary[]>([]);
    const [title, setTitle] = useState('');
    const [error, setError] = useState('');
    const uid = user?.uid;

    useEffect(() => {
        if (!uid) return;
        return onSnapshot(
            collection(db, 'users', uid, 'boards'),
            (snap) => {
                const list = snap.docs.map((d) => ({
                    id: d.id,
                    title: String(d.data().title ?? 'Untitled'),
                }));
                list.sort((a, b) => a.title.localeCompare(b.title));
                setBoards(list);
            },
            (err) => {
                console.error(err);
                setError('Could not load your boards.');
            }
        );
    }, [uid]);

    async function createBoard(e: FormEvent) {
        e.preventDefault();
        const name = title.trim();
        if (!name || !uid) return;
        try {
            const boardRef = doc(collection(db, 'boards'));
            const batch = writeBatch(db);
            batch.set(boardRef, {
                title: name,
                ownerId: uid,
                createdAt: serverTimestamp(),
            });
            batch.set(doc(db, 'users', uid, 'boards', boardRef.id), { title: name });
            await batch.commit();
            setTitle('');
            navigate(`/board/${boardRef.id}`);
        } catch (err) {
            console.error(err);
            setError('Could not create the board.');
        }
    }

    return (
        <div className="app narrow">
            <div className="topbar">
                <h1>LiveBoard</h1>
                <button onClick={() => logout()}>Log out</button>
            </div>
            <p className="muted">Logged in as {user?.email}</p>

            <form className="add-form" onSubmit={createBoard}>
                <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="New board name..."
                    maxLength={40}
                />
                <button type="submit" className="primary">Create</button>
            </form>

            {error && <p className="error">{error}</p>}

            <h2>My boards</h2>
            {boards.length === 0 ? (
                <p className="muted">No boards yet. Create your first one above.</p>
            ) : (
                <ul className="board-list">
                    {boards.map((b) => (
                        <li key={b.id}>
                            <Link to={`/board/${b.id}`}>{b.title}</Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default Boards;