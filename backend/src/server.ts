import app from "./app.js";
import { config } from "./config/env.js";
import { startFulfilmentReminderJob } from "./jobs/fulfilmentReminders.js";
import { startCartReminderJob } from "./jobs/cartReminders.js";

app.listen(config.port, () => {
  console.log(`🚀 Server running on port ${config.port}`);
  startFulfilmentReminderJob();
  startCartReminderJob();
});