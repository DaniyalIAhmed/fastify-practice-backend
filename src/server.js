import Fastify from "fastify";

const fastify = Fastify({
  logger: true,
});

fastify.register(import("./routes/user.route.js"));
fastify.setErrorHandler(function (error, request, reply) {
  if(error.validation) {
    const customErrors = error.validation.map(err=>err.message.includes('email')?"Invalid email format":err.message);
    reply.status(400).send({errors: customErrors});
  }
});

fastify.listen({ port: 3000, host: "0.0.0.0" }, function (err, address) {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
  fastify.log.info("Address: " + address);
});
