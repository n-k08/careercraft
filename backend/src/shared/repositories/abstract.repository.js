export class AbstractRepository {
  unsupported(methodName) {
    throw new Error(`${this.constructor.name} must implement ${methodName}`);
  }
}
