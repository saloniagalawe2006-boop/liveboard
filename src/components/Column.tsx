import type { ReactNode } from 'react';
import { useDroppable } from '@dnd-kit/core';
import {
    SortableContext,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { ColumnId } from '../types';

type Props = {
    id: ColumnId;
    title: string;
    count: number;
    cardIds: string[];
    children: ReactNode;
};

function Column({ id, title, count, cardIds, children }: Props) {
    const { setNodeRef, isOver } = useDroppable({ id });

    return (
        <section ref={setNodeRef} className={isOver ? 'column over' : 'column'}>
            <h2>
                {title} <span className="count">{count}</span>
            </h2>
            <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
                {children}
            </SortableContext>
        </section>
    );
}

export default Column;