import type { ReactNode } from 'react';
import { useDroppable } from '@dnd-kit/core';
import type { ColumnId } from '../types';

type Props = {
    id: ColumnId;
    title: string;
    count: number;
    children: ReactNode;
};

function Column({ id, title, count, children }: Props) {
    const { setNodeRef, isOver } = useDroppable({ id });

    return (
        <section ref={setNodeRef} className={isOver ? 'column over' : 'column'}>
            <h2>
                {title} <span className="count">{count}</span>
            </h2>
            {children}
        </section>
    );
}

export default Column;