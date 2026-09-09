export class TextGenerationProvider {
  async rewrite(_prompt, _context) {
    throw new Error("TextGenerationProvider.rewrite must be implemented");
  }

  async generateResumeDraft(_input) {
    throw new Error("TextGenerationProvider.generateResumeDraft must be implemented");
  }
}
