import type { Instrumentation } from "next";

// One structured line per server-side rendering/route error, so log tooling can alert on it. The digest
// matches what error boundaries show users ("Error reference …").
export const onRequestError: Instrumentation.onRequestError = (error, request, context) => {
  const e = error as Error & { digest?: string };
  console.error(
    JSON.stringify({
      level: "error",
      msg: "request error",
      digest: e.digest,
      error: e.message,
      method: request.method,
      path: request.path,
      route: context.routePath,
      routeType: context.routeType,
    }),
  );
};
