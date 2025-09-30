import prisma from "../config/prisma.config.js";

async function routes(fastify, options) {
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
      const users = await prisma.user.findMany();
      if (users.length > 0) {
        return { users };
      }
      return reply.status(404).send({ message: "No users found" });
    } catch (error) {
      console.error("Error fetching users:", error);
      return reply.status(500).send({ message: "Internal server error" });
    }
  });

  fastify.post("/users", postUserOptions, async (request, reply) => {
    try {
      const { name, email } = request.body;

      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        return reply.code(400).send({ message: "Email already exists" });
      }

      const newUser = await prisma.user.create({
        data: { name, email },
      });

      return reply
        .code(201)
        .send({ message: "User created successfully", user: newUser });
    } catch (error) {
      console.error("Error creating user:", error);
      return reply.status(500).send({ message: "Internal server error" });
    }
  });

  fastify.patch("/users/:id", patchUserOptions, async (request, reply) => {
    try {
      const { name } = request.body;
      const { id } = request.params;

      const user = await prisma.user.updateMany({
        where: { id },
        data: { name },
      });

      if (user.count === 0) {
        return reply.code(404).send({ message: "User not found" });
      }

      return reply.code(200).send({ message: "User updated successfully" });
    } catch (error) {
      console.error("Error updating user:", error);
      return reply.status(500).send({ message: "Internal server error" });
    }
  });

  // DELETE user
  fastify.delete("/users/:id", deleteUserOptions, async (request, reply) => {
    try {
      const { id } = request.params;

      const deletedUser = await prisma.user.deleteMany({
        where: { id },
      });

      if (deletedUser.count === 0) {
        return reply.status(404).send({ message: "User not found" });
      }

      return reply.send({ message: "User deleted successfully" });
    } catch (error) {
      console.error("Error deleting user:", error);
      return reply.status(500).send({ message: "Internal server error" });
    }
  });
}

export default routes;
