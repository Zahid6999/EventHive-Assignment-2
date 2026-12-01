import { app } from "./app";
import { event_db } from "./config/db";
import { env } from "./config/env";

const main = async () => {
  event_db();

  app.listen(env.port, () => {
    console.log(`EventHive API listening on port ${env.port}`);
  });
};
main();
