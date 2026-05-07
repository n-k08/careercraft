import { EventEmitter } from "node:events";

export class InMemoryEventBus {
  constructor() {
    this.emitter = new EventEmitter();
  }

  subscribe(eventName, observer) {
    this.emitter.on(eventName, async (event) => observer.update(event));
  }

  async publish(event) {
    this.emitter.emit(event.name, event);
  }
}
