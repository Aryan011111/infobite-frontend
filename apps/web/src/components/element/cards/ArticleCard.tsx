import { Article } from "@/types/article";
import { formatDistanceToNow, parseISO } from "date-fns";
import Link from "next/link";
import Image from "next/image";
import { IoMdEye } from "react-icons/io";
import { AiOutlineLike } from "react-icons/ai";
import { FiBookmark } from "react-icons/fi";
import { BsThreeDotsVertical } from "react-icons/bs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const ArticleCard = ({ article }: { article: Article }) => {
  const formattedDate = formatDistanceToNow(parseISO(article.createdAt), {
    addSuffix: true,
  });
  
  return (
    <div className="group w-full">
      {/* Thumbnail Section - YouTube style */}
      <Link href={`/user/${article.author.username}/article/${article.slug}`}>
        <div className="relative w-full aspect-[16/9] overflow-hidden rounded-xl mb-3 bg-background">
          {article.thumbnail ? (
            <>
              <Image
                src={article.thumbnail}
                alt={`Thumbnail for ${article.title}`}
                fill
                className="object-cover transition-all duration-200"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-black/0 transition-all duration-200 group-hover:bg-black/40" />
            </>
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50 dark:from-slate-800 dark:via-slate-700 dark:to-blue-900 flex items-center justify-center rounded-xl">
              <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center">
                <FiBookmark className="h-10 w-10 text-primary/40" />
              </div>
              
              {/* Overlay for placeholder */}
              <div className="absolute inset-0 bg-black/0 transition-all duration-200 group-hover:bg-black/20" />
            </div>
          )}

          {/* Duration badge (bottom right corner like YouTube) */}
          {/* <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs font-medium px-1.5 py-0.5 rounded">
            2:07
          </div> */}
        </div>
      </Link>

      {/* Info Section - Below thumbnail like YouTube */}
      <div className="flex gap-3">
        {/* Avatar */}
        <Link href={`/user/${article.author.username}`} className="flex-shrink-0">
          <Avatar className="h-9 w-9">
            <AvatarImage src={article.author.profilePicture} />
            <AvatarFallback className="text-xs">
              {article.author.username.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </Link>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start gap-2">
            <div className="flex-1 min-w-0">
              <Link href={`/user/${article.author.username}/article/${article.slug}`}>
                <h2 className="font-semibold text-sm sm:text-base lg:text-lg leading-tight line-clamp-2 mb-1 sm:mb-1.5 group-hover:text-primary transition-colors duration-200">
                  {article.title || "Untitled Article"}
                </h2>
              </Link>

              {/* Author name */}
              <Link href={`/user/${article.author.username}`}>
                <p className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 mb-0.5 sm:mb-1">
                  {article.author.username}
                </p>
              </Link>

              {/* Views and date */}
              <div className="flex items-center gap-1 text-xs sm:text-sm text-muted-foreground">
                <span>{article.views} views</span>
                <span>•</span>
                <span>{formattedDate}</span>
              </div>
            </div>

            {/* Three dots menu */}
            {article.isSelf && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 flex-shrink-0 hover:bg-accent transition-all duration-200 opacity-0 group-hover:opacity-100"
                  >
                    <BsThreeDotsVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>
                    <Link
                      href={`/user/${article.author.username}/article/${article.slug}/edit`}
                    >
                      Edit
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Link
                      href={`/user/${article.author.username}/article/${article.slug}/setting`}
                    >
                      Settings
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};