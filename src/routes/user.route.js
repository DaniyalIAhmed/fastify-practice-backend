import { ObjectId } from "mongodb";

async function routes(fastify, options) {
  const collection = fastify.mongo.db.collection("users");
  const postUserOptions = {
    schema: {
      body: {
        type: "object",
        required: ["name", "email"],
        properties: {
          name: { type: "string" },
          email: { type: "string", format: "email" },
        },
      },
      response: {
        201: {
          type: "object",
          properties: {
            message: { type: "string" },
            user: { type: "object" },
          },
        },
        400: {
          type: "object",
          properties: {
            message: { type: "string" },
          },
        },
        500: {
          type: "object",
          properties: {
            message: { type: "string" },
          },
        },
      },
    },
  };
  const patchUserOptions = {
    schema: {
      body: {
        type: "object",
        required: ["name"],
        properties: {
          name: { type: "string" },
        },
      },
      response: {
        200: {
          type: "object",
          properties: {
            message: { type: "string" },
          },
        },
        404: {
          type: "object",
          properties: {
            message: { type: "string" },
          },
        },
        500: {
          type: "object",
          properties: {
            message: { type: "string" },
          },
        },
      },
    },
  };
  const deleteUserOptions = {
    schema: {
      params: {
        type: "object",
        required: ["id"],
        properties: {
          id: { type: "string" },
        },
      },
      response: {
        200: {
          type: "object",
          properties: {
            message: { type: "string" },
          },
        },
        404: {
          type: "object",
          properties: {
            message: { type: "string" },
          },
        },
        500: {
          type: "object",
          properties: {
            message: { type: "string" },
          },
        },
      },
    },
  };
  fastify.get("/users", async (request, reply) => {
    try {
      const users = await collection.find().toArray();
      if (users.length > 0) {
        return { users };
      }
      return reply.status(404).send({ message: "No users found" });
    } catch (error) {
      console.error("Error fetching users:", error);
      return reply.status(500).send({ message: "Internal server error" });
    }
  });

  fastify.delete("/users/:id", deleteUserOptions, async (request, reply) => {
    try {
      const { id } = request.params;
      const objectId = new ObjectId(id);
      const result = await collection.deleteOne({ _id: objectId });
      if (result.deletedCount > 0) {
        return { message: "User deleted successfully" };
      }
      return reply.status(404).send({ message: "User not found" });
    } catch (error) {
      console.error("Error deleting user:", error);
      return reply.status(500).send({ message: "Internal server error" });
    }
  });

  fastify.post("/users", postUserOptions, async (request, reply) => {
    try {
      const user = request.body;
      const existingUser = await collection.findOne({ email: user.email });
      if (existingUser) {
        return reply.code(400).send({ message: "Email already exists" });
      }
      const result = await collection.insertOne(user);
      console.log("\n\nResult: ", result);
      return reply
        .code(201)
        .send({ message: "User created successfully", user: result });
    } catch (error) {
      console.error("Error creating user:", error);
      return reply.status(500).send({ message: "Internal server error" });
    }
  });

  fastify.patch("/users/:id", patchUserOptions, async (request, reply) => {
    try {
      const { name } = request.body;
      const { id } = request.params;
      const result = await collection.updateOne(
        { _id: id },
        { $set: { name } }
      );
      if (result.matchedCount === 0) {
        return reply.code(404).send({ message: "User not found" });
      }
      return reply.code(200).send({ message: "User updated successfully" });
    } catch (error) {
      console.error("Error updating user:", error);
      return reply.status(500).send({ message: "Internal server error" });
    }
  });
}

export default routes;
