export class NotificationService {
  async sendEmail(event) {
    console.log("EMAIL_NOTIFICATION", JSON.stringify(event.payload));
  }

  async createInApp(event) {
    console.log("IN_APP_NOTIFICATION", JSON.stringify(event.payload));
  }
}
