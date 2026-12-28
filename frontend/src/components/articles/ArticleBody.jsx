import React from "react";
import { articleParts } from "@/lib/article";

/** The text of an article with its headings and lists */
const ArticleBody = ({ body }) => (
  <div className="text-slate-700 md:text-lg leading-[1.9]! break-words">
    {articleParts(body).map((part, index) => {
      if (part.kind === "heading")
        return (
          <h2 key={index} className="mt-9 text-xl md:text-2xl font-bold leading-normal! text-slate-900 first:mt-0">
            {part.text}
          </h2>
        );
      if (part.kind === "list")
        return (
          <ul key={index} className="mt-3 pl-6 space-y-1.5 list-disc marker:text-blue-600">
            {part.lines.map((line, at) => (
              <li key={at}>{line}</li>
            ))}
          </ul>
        );
      return (
        <p key={index} className="mt-3 whitespace-pre-line first:mt-0">
          {part.text}
        </p>
      );
    })}
  </div>
);

export default ArticleBody;
