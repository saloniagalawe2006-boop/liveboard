import { useDraggable } from '@dnd-kit/core';
import type { Card } from '../types';

type Props = {
    card: Card;
    onDelete: (id: string) => void;
};

function CardItem({ card, onDelete }: Props) {
    const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
        id: card.id,
    });

    return (
        <div
            ref={setNodeRef}
            className={isDragging ? 'card dragging' : 'card'}
            {...attributes}
            {...listeners}
        >
            <p>{card.title}</p>
            <button
                className="delete-btn"
                aria-label={`Delete ${card.title}`}
                onClick={() => onDelete(card.id)}
                onKeyDown={(e) => e.stopPropagation()}
            >
                🗑️
            </button>
        </div>
    );
}

export default CardItem;