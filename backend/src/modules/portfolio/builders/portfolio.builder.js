export class PortfolioBuilder {
  constructor() {
    this.state = {
      theme: "graphite",
      hero: {},
      experiences: [],
      projects: [],
      socialLinks: []
    };
  }

  withTheme(theme) {
    this.state.theme = theme;
    return this;
  }

  withHero(hero) {
    this.state.hero = hero;
    return this;
  }

  withExperiences(experiences) {
    this.state.experiences = experiences;
    return this;
  }

  withProjects(projects) {
    this.state.projects = projects;
    return this;
  }

  withSocialLinks(socialLinks) {
    this.state.socialLinks = socialLinks;
    return this;
  }

  build() {
    return { ...this.state };
  }
}
