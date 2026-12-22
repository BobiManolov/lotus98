"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Article } from "@/data/articles";

function RelatedCard({ article }: { article: Article }) {
  return (
    <Link
      href={`/statii/${article.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm ring-1 ring-slate-900/[0.03] transition-[transform,box-shadow] duration-200 ease-out motion-safe:hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative h-[200px] w-full">
        <Image
          src={article.image}
          alt={article.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover object-center"
        />
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <h3 className="text-lg font-bold leading-snug tracking-tight text-brand-900 sm:text-xl">
          {article.title}
        </h3>
        <span className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-semibold text-accent-dark">
          Прочети повече
          <span
            aria-hidden
            className="transition-transform duration-200 ease-out motion-safe:group-hover:translate-x-1"
          >
            →
          </span>
        </span>
      </div>
    </Link>
  );
}

/** Shows 3 articles, reshuffled client-side on each mount (different every visit). */
export function RelatedArticles({ articles }: { articles: Article[] }) {
  // Deterministic initial render so server and client markup match (no hydration mismatch).
  const [items, setItems] = useState<Article[]>(() => articles.slice(0, 3));

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const shuffled = [...articles];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      setItems(shuffled.slice(0, 3));
    });
    return () => cancelAnimationFrame(id);
  }, [articles]);

  return (
    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <RelatedCard key={item.slug} article={item} />
      ))}
    </div>
  );
}
