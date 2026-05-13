import { TasksBlock } from './TasksBlock'
import { ActivityBlock } from './ActivityBlock'

// =============================================================================
// RightSidebar — uniquement sur Dashboard (homepage CSM).
// Sticky top-0 h-screen scrollable, 60px de padding-bottom.
// Masquée sous 1300px (géré dans Dashboard.tsx via la grille).
// =============================================================================

export function RightSidebar() {
  return (
    <aside
      className="sticky top-0 h-screen overflow-y-auto bg-[var(--teale-bg)] border-l border-teale-border px-5 py-6 space-y-7"
      style={{ paddingBottom: 60 }}
    >
      <TasksBlock />
      <ActivityBlock />
    </aside>
  )
}
