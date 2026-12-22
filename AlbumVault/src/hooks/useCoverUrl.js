import { useEffect, useState } from "react";

export function useCoverUrl(cover) {
  const [preview, setPreview] = useState(null);
  useEffect(() => {
    if (!(cover instanceof Blob)) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(cover);
    setPreview({ cover, url });
    return () => URL.revokeObjectURL(url);
  }, [cover]);

  if (typeof cover === "string") return cover;
  return preview && preview.cover === cover ? preview.url : "";
}
