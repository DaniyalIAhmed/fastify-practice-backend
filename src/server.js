import Fastify from "fastify";
import connectDb from "./config/db.config.js";

const fastify = Fastify({
  logger: true,
});

fastify.register(connectDb);
fastify.register(import("./controllers/user.controller.js"));

fastify.listen({ port: 3000, host: "0.0.0.0" }, function (err, address) {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
  fastify.log.info("Address: " + address);
});
