"use client";
import { useCallback, useState, useEffect, useRef } from "react";
import Cookies from "js-cookie";
import { API_ENDPOINT } from "@/app/utils";
import { useUser } from "@/hooks/use-user";
import { gql } from "@apollo/client";
import client from "@/lib/apolloClient";
import nProgress from "nprogress";
import { useRouter } from "next/navigation";
import Tiptap from "@/components/TipTap";
import Link from "next/link";
import { FiSettings } from "react-icons/fi";
import { FaImage } from "react-icons/fa";
import { useTiptapEditor } from "@/hooks/use-tiptap-editor";
import MenuBar from "@/components/TipTap/MenuBar";
import TipTapBubbleMenu from "@/components/TipTap/TipTapBubbleMenu";
import KeyboardShortcutsHelper from "@/components/TipTap/KeyboardShortcutsHelper";

// shadcn components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

export const Editor = ({
  content,
  slug,
  initialTitle,
  status,
  imageUrl,
}: {
  initialTitle: string;
  content: string;
  slug: string;
  status: string;
  imageUrl: string;
}) => {
  const [articleSlug, setArticleSlug] = useState<string | null>(slug);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "error">(
    "saved"
  );
  const [thumbnail, setThumbnail] = useState<string | null>(imageUrl || null);
  const [title, setTitle] = useState<string>(initialTitle);
  const titleRef = useRef<HTMLTextAreaElement>(null);

  const { user } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  const MUTATION = gql`
    mutation MyMutation($content: String, $title: String, $slug: String!) {
      updateArticle(title: $title, content: $content, slug: $slug) {
        slug
      }
    }
  `;

  const UpdateContent = useCallback(
    async (body: string) => {
      setSaveStatus("saving");
      try {
        const { data } = await client.mutate({
          mutation: MUTATION,
          variables: { content: body, title: null, slug: articleSlug },
        });
        if (data) {
          setSaveStatus("saved");
          setLastSaved(new Date());
        }
      } catch {
        setSaveStatus("error");
      }
    },
    [articleSlug, MUTATION]
  );

  // Initialize TipTap editor with the hook
  const editor = useTiptapEditor({
    initialContent: content,
    onUpdate: UpdateContent,
  });

  const UpdateTitle = useCallback(
    async (title: string) => {
      setSaveStatus("saving");
      try {
        const { data } = await client.mutate({
          mutation: MUTATION,
          variables: { content: null, title: title, slug: articleSlug },
        });
        if (data) {
          const slug = data.updateArticle.slug;
          setArticleSlug(slug);
          setSaveStatus("saved");
          setLastSaved(new Date());
        }
      } catch {
        setSaveStatus("error");
      }
    },
    [articleSlug, MUTATION]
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
  }, [debouncedTitle, initialTitle]);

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

  const PublishArticleMutation = gql`
    mutation MyMutation($slug: String!) {
      publishArticle(slug: $slug)
    }
  `;

  const PublishArticle = async () => {
    const { data } = await client.mutate({
      mutation: PublishArticleMutation,
      variables: { slug: articleSlug },
    });
    if (data.publishArticle != "") {
      nProgress.start();
      router.push(`/user/${user?.username}/article/${data.publishArticle}`);
    }
  };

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

  const handleThumbnailUpload = async (file: File) => {
    if (!articleSlug) return;
    const formData = new FormData();
    formData.append("image", file);

    try {
      nProgress.start();
      const res = await fetch(
        `${API_ENDPOINT.base.url}/article/${articleSlug}/thumbnail/`,
        {
          method: "POST",
          credentials: "include",
          body: formData,
        }
      );

      if (!res.ok) throw new Error("Upload failed");

      const data = await res.json();
      setThumbnail(data.image_url);

      toast({
        title: "Thumbnail Updated",
        description: "Your thumbnail was uploaded successfully.",
      });
    } catch {
      toast({
        title: "Upload Failed",
        description: "There was an error uploading the thumbnail.",
        variant: "destructive",
      });
    } finally {
      nProgress.done();
    }
  };

  const handleThumbnailDelete = async () => {
    if (!articleSlug) return;

    try {
      nProgress.start();
      const res = await fetch(
        `${API_ENDPOINT.base.url}/article/${articleSlug}/thumbnail/`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!res.ok) throw new Error("Delete failed");

      setThumbnail(null);

      toast({
        title: "Thumbnail Removed",
        description: "Your thumbnail was removed successfully.",
      });
    } catch {
      toast({
        title: "Delete Failed",
        description: "There was an error removing the thumbnail.",
        variant: "destructive",
      });
    } finally {
      nProgress.done();
    }
  };

  return (
    <div>
      <div className="sticky top-[60px] z-20 bg-background">
        <div className="flex items-center justify-between p-4 bg-background/95 backdrop-blur-sm border border-border rounded-lg shadow-sm">
          <div className="flex items-center gap-4">
            {/* Upload Thumbnail */}
            <div className="relative">
              <Input
                id="thumbnailUpload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleThumbnailUpload(file);
                }}
              />
              <Button
                size="sm"
                onClick={() =>
                  document.getElementById("thumbnailUpload")?.click()
                }
                variant="outline"
                className="flex items-center gap-2 hover:bg-primary/10 transition-colors duration-200"
              >
                <FaImage className="w-4 h-4" />
                <span className="hidden sm:inline">Upload Thumbnail</span>
                <span className="sm:hidden">Thumbnail</span>
              </Button>
            </div>

            {/* Publish / Update */}
            <Button
              size="sm"
              className="bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg transition-all duration-200"
              onClick={PublishArticle}
            >
              {status === "DR" ? "Publish" : "Update"}
            </Button>

            {/* Settings */}
            <Link
              href={`/user/${user?.username}/article/${articleSlug}/setting`}
            >
              <Button
                size="sm"
                variant="ghost"
                className="hover:bg-muted transition-colors duration-200"
              >
                <FiSettings className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          <SaveIndicator />
        </div>
      </div>
      {/* Main Toolbar - Fixed at top */}
      <div className="sticky top-[120px] z-30 bg-background/95 backdrop-blur-sm border-b border-border">
        <MenuBar editor={editor} />
      </div>

      {/* Floating Keyboard Shortcuts Helper */}
      <div className="fixed bottom-6 left-6 z-20">
        <div className="h-12 w-12 rounded-full shadow-lg bg-background/95 backdrop-blur-sm border-2 border-border/50 flex items-center justify-center hover:bg-muted/50 transition-all duration-200">
          <KeyboardShortcutsHelper />
        </div>
      </div>

      {/* Bubble Menu */}
      {editor && <TipTapBubbleMenu editor={editor} />}

      {/* Toolbar - Fixed below MenuBar */}

      {/* Thumbnail Preview Section */}
      {thumbnail && (
        <div className="mb-8 mx-auto px-6">
          <div className="relative group w-full">
            <div className="relative aspect-video w-full overflow-hidden rounded-lg">
              <img
                src={thumbnail}
                alt="Article Thumbnail"
                className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
              <Button
                size="sm"
                variant="destructive"
                onClick={handleThumbnailDelete}
                className="absolute top-2 right-2 h-8 w-8 p-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg hover:shadow-xl"
                title="Remove thumbnail"
              >
                <span className="sr-only">Remove thumbnail</span>×
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Document Title Input - Notion Style */}
      <div className="mx-auto px-6">
        <div className="mb-6">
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
