import fastifyPlugin from "fastify-plugin";
import fastifyMongo from "@fastify/mongodb";

const connectDb = async (fastify, options) => {
  fastify.register(fastifyMongo, {
    forceClose: true,
    url: "mongodb+srv://admin:3421@cluster0.pmtfcbn.mongodb.net/fastify?retryWrites=true&w=majority&appName=Cluster0",
  });
};

export default fastifyPlugin(connectDb);