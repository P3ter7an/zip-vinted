declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    EDIT_TOKEN?: string;
    BUCKET?: R2Bucket;
  }
}
