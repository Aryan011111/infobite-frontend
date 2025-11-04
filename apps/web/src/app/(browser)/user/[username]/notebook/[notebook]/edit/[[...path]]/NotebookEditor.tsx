"use client";
import { useCallback, useState, useEffect, useRef } from "react";
import { gql } from "@apollo/client";
import client from "@/lib/apolloClient";
import { useRouter } from "next/navigation";
import Tiptap from "@/components/TipTap";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useTiptapEditor } from "@/hooks/use-tiptap-editor";
import MenuBar from "@/components/TipTap/MenuBar";
import TipTapBubbleMenu from "@/components/TipTap/TipTapBubbleMenu";
import KeyboardShortcutsHelper from "@/components/TipTap/KeyboardShortcutsHelper";

export const NotebookEditor = ({
  content,
  title: initialTitle,
  notebookSlug,
  pagePath,
}: {
  title: string;
  content: string;
  notebookSlug: string;
  pagePath: string;
}) => {
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "error">("saved");
  const [title, setTitle] = useState<string>(initialTitle);
  const titleRef = useRef<HTMLTextAreaElement>(null);

  const router = useRouter();
  const { toast } = useToast();

  const UPDATE_PAGE_MUTATION = gql`
    mutation UpdatePage($notebookSlug: String!, $pagePath: String!, $content: String, $title: String) {
      updatePage(notebookSlug: $notebookSlug, pagePath: $pagePath, content: $content, title: $title) {
        ... on PageType {
          id
          slug
          title
        }
      }
    }
  `;

  const UpdateContent = useCallback(
    async (body: string) => {
      setSaveStatus("saving");
      try {
        const { data } = await client.mutate({
          mutation: UPDATE_PAGE_MUTATION,
          variables: { 
            content: body, 
            title: null, 
            notebookSlug,
            pagePath 
          },
        });
        if (data) {
          setSaveStatus("saved");
          setLastSaved(new Date());
        }
      } catch (error) {
        console.error("Error updating content:", error);
        setSaveStatus("error");
      }
    },
    [notebookSlug, pagePath, UPDATE_PAGE_MUTATION]
  );

  // Initialize TipTap editor with the hook
  const editor = useTiptapEditor({
    initialContent: content,
    onUpdate: UpdateContent,
  });

  const UpdateTitle = useCallback(
    async (newTitle: string) => {
      setSaveStatus("saving");
      try {
        const { data } = await client.mutate({
          mutation: UPDATE_PAGE_MUTATION,
          variables: { 
            content: null, 
            title: newTitle, 
            notebookSlug,
            pagePath 
          },
        });
        if (data) {
          setSaveStatus("saved");
          setLastSaved(new Date());
        }
      } catch (error) {
        console.error("Error updating title:", error);
        setSaveStatus("error");
      }
    },
    [notebookSlug, pagePath, UPDATE_PAGE_MUTATION]
  );

  // Debounce function
  const useDebounce = (value: string, delay: number) => {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
      const handler = setTimeout(() => {
        setDebouncedValue(value);
      }, delay);

      return () => {
        clearTimeout(handler);
      };
    }, [value, delay]);

    return debouncedValue;
  };

  // Debounced title
  const debouncedTitle = useDebounce(title, 500);

  // Effect for title changes
  useEffect(() => {
    if (debouncedTitle !== initialTitle) {
      UpdateTitle(debouncedTitle);
    }
  }, [debouncedTitle, initialTitle, UpdateTitle]);

  // Auto-resize title textarea
  const autoResizeTitle = useCallback((element?: HTMLTextAreaElement) => {
    const textarea = element || titleRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = textarea.scrollHeight + "px";
    }
  }, []);

  // Effect to resize title when it changes
  useEffect(() => {
    autoResizeTitle();
  }, [title, autoResizeTitle]);

  // Keyboard shortcut handler for Ctrl+S
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key === "s") {
        event.preventDefault();
        if (editor) {
          const content = editor.getHTML();
          UpdateContent(content);
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [editor, UpdateContent]);

  const getTimeElapsed = () => {
    if (!lastSaved) return "";
    const now = new Date();
    const diffInMinutes = Math.floor(
      (now.getTime() - lastSaved.getTime()) / (1000 * 60)
    );
    if (diffInMinutes === 0) return "just now";
    if (diffInMinutes === 1) return "1 minute ago";
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
    const hours = Math.floor(diffInMinutes / 60);
    return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setLastSaved((prev) => (prev ? new Date(prev) : null));
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setLastSaved(new Date());
  }, []);

  const SaveIndicator = () => (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      {saveStatus === "saving" && (
        <>
          <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
          <span>Saving...</span>
        </>
      )}
      {saveStatus === "saved" && (
        <>
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span>Saved {getTimeElapsed()}</span>
        </>
      )}
      {saveStatus === "error" && (
        <>
          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
          <span>Error saving</span>
        </>
      )}
    </div>
  );

  return (
    <div>
      {/* Main Toolbar - Fixed at top */}
      <div className="sticky top-4 z-30">
        <MenuBar editor={editor} className="rounded-full mx-2"/>
      </div>

      {/* Bubble Menu */}
      {editor && <TipTapBubbleMenu editor={editor} />}

      {/* Document Title Input - Notion Style */}
      <div className="mx-auto px-6 my-6">
        <div className="">
          <textarea
            ref={titleRef}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Untitled"
            className="font-bold border-none px-0 py-2 h-auto focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent placeholder:text-muted-foreground/60 resize-none w-full overflow-hidden focus:outline-none"
            style={{
              lineHeight: "1.1",
              fontWeight: "800",
              fontSize: "2.8rem",
              minHeight: "3.5rem",
              outline: "none",
              border: "none",
            }}
            rows={1}
            onInput={(e) => autoResizeTitle(e.target as HTMLTextAreaElement)}
            onFocus={(e) => autoResizeTitle(e.target as HTMLTextAreaElement)}
          />
        </div>
      </div>

      {/* Editor */}
      <Tiptap editor={editor} initialContent={content} />
    </div>
  );
};
