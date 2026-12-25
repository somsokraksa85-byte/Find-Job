import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

/** Search text of a page, filled from ?q= when someone arrives from the dashboard search */
export const useQueryText = () => {
  const [params] = useSearchParams();
  const fromUrl = params.get("q") || "";
  const [text, setText] = useState(fromUrl);

  useEffect(() => {
    setText(fromUrl);
  }, [fromUrl]);

  return [text, setText];
};
