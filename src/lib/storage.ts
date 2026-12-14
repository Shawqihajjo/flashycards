import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";

/** Name of the bucket declared in neon.ts. */
export const UPLOADS_BUCKET = "uploads";

let _files: Files | undefined;

/**
 * Neon Object Storage client. Endpoint, region and credentials come from the
 * injected AWS_* env vars (AWS_ENDPOINT_URL_S3, AWS_REGION, ...).
 */
export function getFiles() {
  return (_files ??= new Files({ adapter: neon({ bucket: UPLOADS_BUCKET }) }));
}
