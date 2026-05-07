export class TextGenerationProvider {
  async rewrite(_prompt, _context) {
    throw new Error("TextGenerationProvider.rewrite must be implemented");
  }
}
