export type ColumnId = 'todo' | 'doing' | 'done';

export type Card = {
    id: string;
    title: string;
    columnId: ColumnId;
    order: number;
};

export const COLUMNS: { id: ColumnId; title: string }[] = [
    { id: 'todo', title: '📝 To do' },
    { id: 'doing', title: '🚧 Doing' },
    { id: 'done', title: '✅ Done' },
];