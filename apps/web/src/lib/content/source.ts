/**
 * Where content comes from. Every source returns raw data; the repository checks
 * its shape, so a broken API fails the build as loudly as a broken JSON file.
 */
export interface ContentSource {
  readonly name: string;
  projects(): Promise<unknown>;
  posts(): Promise<unknown>;
  caseStudies(): Promise<unknown>;
  services(): Promise<unknown>;
  faq(): Promise<unknown>;
  quotes(): Promise<unknown>;
  cv(): Promise<unknown>;
}
