import { Metadata } from "next";
import { ArticlesView } from "./ArticlesView";

export const metadata: Metadata = {
  title: "Articles | InfoBite",
  description: "Discover and explore articles from the InfoBite community",
};

export default function ArticlesPage() {
  return <ArticlesView />;
}
