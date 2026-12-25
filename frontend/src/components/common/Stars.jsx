import React from "react";
import { Star } from "lucide-react";

const Stars = ({ rating, className = "size-4" }) => (
  <span className="flex gap-0.5" role="img" aria-label={`${rating} ផ្កាយ ក្នុងចំណោម 5`}>
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        className={`${className} ${star <= Math.round(rating) ? "fill-amber-400 text-amber-400" : "text-slate-300"}`}
      />
    ))}
  </span>
);

export default Stars;
