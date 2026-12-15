export type CatalogSnapshot<T> = { catalog: T; isStatic: boolean };

/** The caller owns scheduling and rendering; only the newest refresh may publish. */
export function createCatalogLoader<T>(options: {
  live: (signal: AbortSignal) => Promise<T>;
  fallback: (signal: AbortSignal) => Promise<T>;
  publish: (snapshot: CatalogSnapshot<T>) => void;
  fail: (error: unknown) => void;
}) {
  let current: AbortController | undefined;
  const cancel = () => { current?.abort(); current = undefined; };
  const load = async () => {
    cancel();
    const owner = new AbortController();
    current = owner;
    const active = () => current === owner && !owner.signal.aborted;
    try {
      let catalog: T;
      let isStatic = false;
      try { catalog = await options.live(owner.signal); }
      catch (error) {
        if (!active()) return;
        catalog = await options.fallback(owner.signal);
        isStatic = true;
      }
      if (active()) options.publish({ catalog, isStatic });
    } catch (error) { if (active()) options.fail(error); }
    finally { if (current === owner) current = undefined; }
  };
  const loadIfIdle = () => current ? Promise.resolve() : load();
  return { load, loadIfIdle, cancel };
}

export async function readCatalog<T extends { items: unknown[] }>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('无法读取资源目录');
  const catalog = await response.json();
  if (!Array.isArray(catalog?.items)) throw new Error('资源目录格式无效');
  return catalog as T;
}
