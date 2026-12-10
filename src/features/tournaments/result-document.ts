import axiosInstance from "@/lib/axios";

/** The PDF's bytes, served by our API, for the in-app viewer to render. */
export function getResultDocumentContentUrl(tournamentId: string) {
  return axiosInstance.getUri({
    url: `/result/${tournamentId}/document/content`,
  });
}

/**
 * A link to a tournament's published results PDF. The endpoint is public and
 * redirects to the file, so this is used as an ordinary href.
 */
export function getResultDocumentUrl(
  tournamentId: string,
  { download = false }: { download?: boolean } = {},
) {
  return axiosInstance.getUri({
    url: `/result/${tournamentId}/document`,
    params: download ? { download: true } : undefined,
  });
}
