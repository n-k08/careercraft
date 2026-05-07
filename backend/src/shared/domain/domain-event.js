export class DomainEvent {
  constructor(name, payload) {
    this.name = name;
    this.payload = payload;
    this.occurredAt = new Date().toISOString();
  }
}
