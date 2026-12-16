import { useEffect, useState } from "react";
import { withBase } from "../data/assetPath";

/** JSON complementario del sitio (contraste externo, revisión). Si no carga, no se muestra. */
export function useExtra<T>(file: string, empty: T) {
  const [data, setData] = useState<T>(empty);
  useEffect(() => {
    fetch(withBase(`/${file}`))
      .then((r) => (r.ok ? r.json() : empty))
      .then(setData)
      .catch(() => {});
  }, [file]);
  return data;
}
