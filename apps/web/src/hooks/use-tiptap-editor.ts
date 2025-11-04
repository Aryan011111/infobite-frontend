import { useEditor } from "@tiptap/react";
import { Extension } from "@tiptap/core";
import Heading from "@tiptap/extension-heading";
import Document from "@tiptap/extension-document";
import Paragraph from "@tiptap/extension-paragraph";
import Text from "@tiptap/extension-text";
import Bold from "@tiptap/extension-bold";
import Italic from "@tiptap/extension-italic";
import Code from "@tiptap/extension-code";
import Strike from "@tiptap/extension-strike";
import Highlight from "@tiptap/extension-highlight";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import Underline from "@tiptap/extension-underline";
import { UndoRedo, Dropcursor } from "@tiptap/extensions";
import Blockquote from "@tiptap/extension-blockquote";
import { OrderedList, BulletList, ListItem } from "@tiptap/extension-list";
import HardBreak from "@tiptap/extension-hard-break";
import HorizontalRule from "@tiptap/extension-horizontal-rule";
import TextAlign from "@tiptap/extension-text-align";
import Typography from "@tiptap/extension-typography";
import UniqueID from "@tiptap/extension-unique-id";
import {
  FontFamily,
  TextStyle,
  Color,
  FontSize,
} from "@tiptap/extension-text-style";
import { Placeholder } from "@tiptap/extensions";
import Link from "@tiptap/extension-link";
import { Selection } from "@tiptap/extensions";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { all, createLowlight } from "lowlight";
import { Mathematics } from "@tiptap/extension-mathematics";
import ResizableImage from "@/components/TipTap/extensions/ResizableImage";

interface UseTiptapEditorOptions {
  initialContent?: string | null;
  onUpdate?: (content: string) => void;
  placeholder?: string;
}

export const useTiptapEditor = ({
  initialContent = null,
  onUpdate,
  placeholder = "Start writing ...",
}: UseTiptapEditorOptions = {}) => {

  // Create a lowlight instance with all languages loaded
  const lowlight = createLowlight(all);

  const editor = useEditor({
    extensions: [
      // Custom extension to persist font family and size for new paragraphs
      Extension.create({
        name: "persistentTextStyle",
        addStorage() {
          return {
            defaultFontFamily: null as string | null,
            defaultFontSize: null as string | null,
          };
        },
        onSelectionUpdate() {
          const attrs = this.editor.getAttributes("textStyle") as {
            fontFamily?: string;
            fontSize?: string;
          };
          if (attrs?.fontFamily)
            this.storage.defaultFontFamily = attrs.fontFamily;
          if (attrs?.fontSize) this.storage.defaultFontSize = attrs.fontSize;
        },
        addKeyboardShortcuts() {
          return {
            Enter: () => {
              // Check if we're inside a code block - if so, let the default behavior handle it
              if (this.editor.isActive("codeBlock")) {
                return false;
              }

              const { defaultFontFamily, defaultFontSize } = this.storage as {
                defaultFontFamily: string | null;
                defaultFontSize: string | null;
              };

              // Split the block first
              const result = this.editor.chain().focus().splitBlock().run();

              // Then apply the stored font styles to the new paragraph
              if (result && (defaultFontFamily || defaultFontSize)) {
                const attrs: Record<string, string> = {};
                if (defaultFontFamily) attrs.fontFamily = defaultFontFamily;
                if (defaultFontSize) attrs.fontSize = defaultFontSize;
                this.editor.chain().focus().setMark("textStyle", attrs).run();
              }

              return result;
            },
            // Auto-convert math patterns when typing
            $: () => {
              return false;
            },
            // Handle space to trigger math conversions
            " ": () => {
              const { state } = this.editor;
              const { selection } = state;
              const { $from } = selection;

              // Get text before cursor
              const textBefore = $from.parent.textContent.slice(
                0,
                $from.parentOffset
              );

              // Check for block math pattern: $$ + space
              if (textBefore.endsWith("$$")) {
                this.editor
                  .chain()
                  .deleteRange({
                    from: $from.pos - 2,
                    to: $from.pos,
                  })
                  .insertContent(
                    '<div class="tiptap-mathematics-render" data-type="block-math" data-latex=""></div>'
                  )
                  .run();
                return true;
              }

              // Check for inline math pattern: content$ + space
              const inlineMathMatch = textBefore.match(/([^$\s]+)\$$/);
              if (inlineMathMatch) {
                const mathContent = inlineMathMatch[1];

                // Only convert if it looks like math and is reasonable length
                if (
                  mathContent.length <= 30 &&
                  mathContent.length > 0 &&
                  (/[a-zA-Z]/.test(mathContent) ||
                    /[\+\-\*\/\=\^\(\)\[\]{}\\]/.test(mathContent) ||
                    /\d/.test(mathContent))
                ) {
                  this.editor
                    .chain()
                    .deleteRange({
                      from: $from.pos - mathContent.length - 1,
                      to: $from.pos,
                    })
                    .insertContent(
                      `<span class="tiptap-mathematics-render" data-type="inline-math" data-latex="${mathContent}"></span> `
                    )
                    .run();
                  return true;
                }
              }

              return false;
            },
          };
        },
      }),
      // Custom extension to handle math markdown paste
      Extension.create({
        name: "mathMarkdownPaste",
        addProseMirrorPlugins() {
          const { Plugin, PluginKey } = require("@tiptap/pm/state");

          return [
            new Plugin({
              key: new PluginKey("mathMarkdownPaste"),
              props: {
                handlePaste: (view: any, event: ClipboardEvent, slice: any) => {
                  const text = event.clipboardData?.getData("text/plain");
                  if (!text) return false;

                  // Check if text contains math expressions
                  const hasBlockMath = /\$\$[\s\S]*?\$\$/g.test(text);
                  const hasInlineMath =
                    /(?<!\$)\$(?!\$)[\s\S]*?(?<!\$)\$(?!\$)/g.test(text);

                  if (hasBlockMath || hasInlineMath) {
                    event.preventDefault();

                    let processedText = text;

                    // Process block math first ($$...$$)
                    processedText = processedText.replace(
                      /\$\$([\s\S]*?)\$\$/g,
                      (match: string, latex: string) => {
                        const cleanLatex = latex.trim();
                        return `<div class="tiptap-mathematics-render" data-type="block-math" data-latex="${cleanLatex.replace(
                          /"/g,
                          "&quot;"
                        )}"></div>`;
                      }
                    );

                    // Process inline math ($...$)
                    processedText = processedText.replace(
                      /(?<!\$)\$(?!\$)([\s\S]*?)(?<!\$)\$(?!\$)/g,
                      (match: string, latex: string) => {
                        const cleanLatex = latex.trim();
                        return `<span class="tiptap-mathematics-render" data-type="inline-math" data-latex="${cleanLatex.replace(
                          /"/g,
                          "&quot;"
                        )}"></span>`;
                      }
                    );

                    // Convert remaining markdown to basic HTML
                    processedText = processedText
                      .replace(/\n\n/g, "</p><p>")
                      .replace(/\n/g, "<br>")
                      .replace(/^/, "<p>")
                      .replace(/$/, "</p>");

                    // Insert the processed content
                    this.editor
                      .chain()
                      .focus()
                      .insertContent(processedText)
                      .run();
                    return true;
                  }

                  return false;
                },
              },
            }),
          ];
        },
      }),
      UniqueID.configure({
        types: ["heading"],
        generateID: () => {
          return `heading-${Date.now()}-${Math.random()
            .toString(36)
            .substr(2, 9)}`;
        },
      }),
      Heading.configure({
        levels: [1, 2, 3, 4, 5, 6],
      }),
      Document,
      Paragraph,
      Text,
      // TextStyle and Color extensions must come before formatting marks
      TextStyle,
      Color.configure({
        types: ["textStyle"],
      }),
      FontFamily,
      FontSize,
      Bold,
      Italic,
      Strike,
      Code,
      Highlight.configure({
        multicolor: true,
      }),
      Subscript,
      Superscript,
      Underline,
      UndoRedo,
      Blockquote,
      OrderedList,
      BulletList,
      ListItem,
      HardBreak,
      HorizontalRule,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Typography,
      Link.configure({
        openOnClick: false,
        autolink: true,
        defaultProtocol: "https",
      }),
      Placeholder.configure({
        placeholder,
      }),
      Selection,
      CodeBlockLowlight.configure({
        lowlight,
        defaultLanguage: "javascript",
        languageClassPrefix: "language-",
      }),
      Mathematics.configure({
        blockOptions: {
          onClick: (node, pos) => {
            // Math editing is now handled internally by MenuBar
          },
        },
        inlineOptions: {
          onClick: (node, pos) => {
            // Math editing is now handled internally by MenuBar
          },
        },
      }),
      Dropcursor.configure({
        color: "blue",
        width: 2,
      }),
      ResizableImage,
    ],
    content: initialContent || "<p></p>",
    onUpdate: ({ editor }) => {
      const content = editor.getHTML();
      if (onUpdate) {
        clearTimeout((window as any).contentDebounceTimer);
        (window as any).contentDebounceTimer = setTimeout(() => {
          onUpdate(content);
        }, 500);
      }
    },
    immediatelyRender: false,
  });

  return editor;
};
