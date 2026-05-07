export class EmailNotificationObserver {
  constructor(notificationService) {
    this.notificationService = notificationService;
  }

  async update(event) {
    await this.notificationService.sendEmail(event);
  }
}

export class InAppNotificationObserver {
  constructor(notificationService) {
    this.notificationService = notificationService;
  }

  async update(event) {
    await this.notificationService.createInApp(event);
  }
}
