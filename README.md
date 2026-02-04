# React Notion Clone

## 1. Polymorphic Data Model Strategy
We use a single `blocks` table with a `properties` JSON column.
- **Text/Header Blocks**: Use `content` column for text. `properties` is empty or stores style flags.
- **Image Blocks**: `content` stores caption (searchable). `properties` stores `{ src, width, height }`.
- **Todo Blocks**: `content` stores text. `properties` stores `{ checked: boolean }`.

## 2. Component Architecture (Registry Pattern)
The `BlockRenderer` component acts as the registry. It maps `block.type` to specific React components (`TextBlock`, `ImageBlock`, `TodoBlock`). Adding a new block type only requires creating the component and adding one line to the switch case in `BlockRenderer`.

## 3. State Management & Auto-Save
- **Local State**: React `useState` holds the array of blocks for instant UI feedback (Optimistic UI).
- **Persistence**: We use a `useDebounce` hook (500ms-1000ms) to trigger saves.
- **Diffing**: In a real app, we would only send the `id` and changed fields of the modified block to the API (`PATCH /blocks/:id`).

## 4. Surprise Feature: Markdown Shortcuts
- Type `# ` at the start of a text block -> Converts to **Heading 1**.
- Type `## ` -> **Heading 2**.
- Type `[] ` -> **Todo List**.
- Type `---` -> **Divider**.

## Order of Operations (60 Minute Plan)
1.  **Setup Types**: Define `Block` interface and `BlockType` union.
2.  **Scaffold Editor**: Create main `Editor` component with state.
3.  **Base Block Component**: Create a `BlockWrapper` handling hover states and menus.
4.  **ContentEditable**: Build a robust `ContentInput` component that handles cursor position and `onKeyDown`.
5.  **Registry**: Implement `BlockRenderer` to switch between types.
6.  **Interactions**: Implement `Enter` (new block), `Backspace` (merge/delete), and `Arrow` navigation.
7.  **Persistance**: Wire up `useEffect` with `localStorage` (mocking backend).
8.  **Polish**: Add Tailwind styles for "Notion-like" feel.
