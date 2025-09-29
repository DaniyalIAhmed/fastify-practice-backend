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
    },
  };
  fastify.get("/users", async (request, reply) => {
    const users = await collection.find().toArray();
    if (users.length > 0) {
      return { users };
    }
    return { users: [] };
  });

  fastify.delete("/users/:id", async (request, reply) => {
    const { id } = request.params;
    const result = await collection.deleteOne({ _id: id });
    console.log(result);
    if (result.deletedCount > 0) {
      return { message: "User deleted successfully" };
    }
    return { message: "User not found" };
  });

  fastify.post("/users", postUserOptions, async (request, reply) => {
    const user = request.body;
    const result = await collection.insertOne(user);
    console.log("Result: ", result);
    if (result.insertedCount > 0) {
      return { message: "User created successfully", user: result.ops[0] };
    }
    return { message: "User creation failed" };
  });

  fastify.patch("/users/:id", patchUserOptions, async (request, reply) => {
    const { name } = request.body;
    const { id } = request.params;
    const result = await collection.updateOne({ _id: id }, { $set: { name } });
    console.log(result);
    if (result.matchedCount === 0) {
      return { message: "User not found" };
    }
    return { message: "User updated successfully" };
  });
}

export default routes;
