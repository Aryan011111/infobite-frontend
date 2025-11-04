"use client";
import { gql } from "@apollo/client";
import { useEffect, useState, useCallback } from "react";
import client from "@/lib/apolloClient";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  FaSearch,
  FaExclamationTriangle,
} from "react-icons/fa";
import { ArticleCard } from "@/components/element/cards/ArticleCard";
import { Article } from "@/types/article";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

const ARTICLES_QUERY = gql`
  query GetArticles($query: String, $sortBy: ArticleSortBy) {
    articles(query: $query, sortBy: $sortBy) {
      slug
      title
      views
      createdAt
      likesCount
      status
      isSelf
      thumbnail
      author {
        username
        firstName
        lastName
        profilePicture
        isSelf
      }
    }
  }
`;

export const ArticlesView = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"LATEST" | "OLDEST" | "POPULAR">("LATEST");

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchArticles = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data } = await client.query({
        query: ARTICLES_QUERY,
        variables: {
          query: debouncedSearchQuery || "",
          sortBy,
        },
        fetchPolicy: 'network-only',
      });
      
      setArticles(data.articles || []);
    } catch (err) {
      console.error("Error fetching articles:", err);
      setError("Failed to load articles. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearchQuery, sortBy]);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchArticles();
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Discover Articles</h1>
        <p className="text-muted-foreground">
          Explore insightful articles shared by the InfoBite community
        </p>
      </div>

      {/* Search and Filters */}
      <div className="mb-8 space-y-4">
        <form onSubmit={handleSearch} className="flex gap-4">
          <div className="relative flex-1">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button type="submit" disabled={loading}>
            Search
          </Button>
        </form>

        <div className="flex flex-wrap gap-4">
          <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="LATEST">Latest</SelectItem>
              <SelectItem value="OLDEST">Oldest</SelectItem>
              <SelectItem value="POPULAR">Most Popular</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Loading State */}
      {loading && articles.length === 0 && (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="text-center py-20">
          <div className="inline-flex items-center gap-2 text-destructive mb-4">
            <FaExclamationTriangle className="h-6 w-6" />
            <p className="text-lg font-semibold">{error}</p>
          </div>
          <Button onClick={() => fetchArticles()} variant="outline">
            Try Again
          </Button>
        </div>
      )}

      {/* Articles Grid */}
      {!loading && !error && articles.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article) => (
            <div key={article.slug} className="transform hover:-translate-y-1 transition-all duration-300">
              <ArticleCard article={article} />
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && articles.length === 0 && (
        <div className="text-center py-20">
          <div className="mb-4">
            <FaSearch className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-2xl font-semibold mb-2">No articles found</h3>
            <p className="text-muted-foreground">
              {searchQuery
                ? "Try adjusting your search"
                : "Be the first to create an article!"}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
