import { Editor } from "@tiptap/react";

export interface KeyboardShortcut {
  keys: string[];
  description: string;
}

export interface ShortcutCategory {
  category: string;
  items: KeyboardShortcut[];
}

export interface MenuBarProps {
  editor: Editor | null;
  onHideToolbar?: () => void;
  className?: string;
}

export interface TipTapBubbleMenuProps {
  editor: Editor;
}

export interface TipTapProps {
  editor?: Editor | null;
  initialContent?: string | null;
}
