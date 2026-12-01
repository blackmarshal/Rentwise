import http from "http";
import app from "./app.js";
import connectDB, { getDbMode } from "./database/mongo.js";
import { seedDatabase } from "./database/seed.js";
import { ENV } from "./config/env.js";
import { initSocket } from "./config/socket.js";

const startServer = async () => {
  await connectDB();
  await seedDatabase();

  const server = http.createServer(app);
  initSocket(server);

  server.listen(ENV.PORT, "0.0.0.0", () => {
    console.log(
      `RentWise Backend running on port ${ENV.PORT} (db=${getDbMode()})`
    );
  });
};

startServer();
