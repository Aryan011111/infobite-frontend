"use client";

import { EditorContent } from "@tiptap/react";
import { TipTapProps } from "./types";

const Tiptap = ({
  editor: externalEditor,
  initialContent = null,
}: TipTapProps) => {
  // Use external editor if provided
  const editor = externalEditor || null;

  return (
    <div className="w-full">
      <div className="mx-auto px-6">
        {/* Editor Content */}
        <div className="mb-8">
          <EditorContent
            editor={editor}
            className="prose prose-strong:text-inherit dark:prose-invert max-w-none 
              [&_pre]:bg-muted/70 [&_pre]:border [&_pre]:rounded-lg [&_pre]:p-4 [&_pre]:overflow-x-auto 
              [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-sm [&_pre_code]:font-mono 
              [&_.math-inline]:bg-muted/50 [&_.math-inline]:px-2 [&_.math-inline]:py-1 [&_.math-inline]:rounded-md [&_.math-inline]:text-sm
              [&_.math-display]:bg-muted/30 [&_.math-display]:p-4 [&_.math-display]:rounded-lg [&_.math-display]:my-6 [&_.math-display]:text-center
              [&_.tiptap-mathematics-render[data-type='block-math']]:bg-muted/40 [&_.tiptap-mathematics-render[data-type='block-math']]:border [&_.tiptap-mathematics-render[data-type='block-math']]:border-border/30 [&_.tiptap-mathematics-render[data-type='block-math']]:rounded-lg [&_.tiptap-mathematics-render[data-type='block-math']]:p-4 [&_.tiptap-mathematics-render[data-type='block-math']]:my-4 [&_.tiptap-mathematics-render[data-type='block-math']]:min-h-[3rem] [&_.tiptap-mathematics-render[data-type='block-math']]:flex [&_.tiptap-mathematics-render[data-type='block-math']]:items-center [&_.tiptap-mathematics-render[data-type='block-math']]:justify-center [&_.tiptap-mathematics-render[data-type='block-math']]:cursor-pointer [&_.tiptap-mathematics-render[data-type='block-math']]:transition-colors [&_.tiptap-mathematics-render[data-type='block-math']]:hover:bg-muted/60
              [&_.tiptap-mathematics-render[data-type='inline-math']]:bg-muted/30 [&_.tiptap-mathematics-render[data-type='inline-math']]:px-2 [&_.tiptap-mathematics-render[data-type='inline-math']]:py-1 [&_.tiptap-mathematics-render[data-type='inline-math']]:rounded-md [&_.tiptap-mathematics-render[data-type='inline-math']]:text-sm [&_.tiptap-mathematics-render[data-type='inline-math']]:cursor-pointer [&_.tiptap-mathematics-render[data-type='inline-math']]:transition-colors [&_.tiptap-mathematics-render[data-type='inline-math']]:hover:bg-muted/50
              [&_blockquote]:border-l-4 [&_blockquote]:border-primary/30 [&_blockquote]:bg-muted/30 [&_blockquote]:pl-4 [&_blockquote]:py-2 [&_blockquote]:rounded-r-md
              [&_img]:rounded-lg [&_img]:shadow-sm"
          />
        </div>

        {/* Bottom spacer for easier editing */}
        <div
          className="h-60 w-full cursor-pointer flex items-center justify-center text-muted-foreground/50 transition-all duration-200"
          onClick={() => {
            if (editor) {
              // Move cursor to the end and add a new paragraph
              editor
                .chain()
                .focus()
                .setTextSelection(editor.state.doc.content.size)
                .insertContent("<p></p>")
                .run();
            }
          }}
        />
      </div>
    </div>
  );
};

export default Tiptap;
