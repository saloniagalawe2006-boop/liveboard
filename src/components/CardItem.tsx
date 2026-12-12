import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Card } from '../types';

type Props = {
    card: Card;
    onDelete: (id: string) => void;
};

function CardItem({ card, onDelete }: Props) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
        useSortable({ id: card.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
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