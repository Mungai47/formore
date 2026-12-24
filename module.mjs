import { appRoot } from "@prisma/composer";
import { variable } from "@prisma/composer-prisma-cloud";
import { postgres } from "@prisma/composer-prisma-cloud/orm";
import web, { catalogData } from "./service.mjs";

export default appRoot("prisma-postgres-coral-pebble", ({ provision }) => {
  const db = provision(
    postgres({
      name: "db",
      contract: catalogData,
      config: "./prisma.config.ts",
      targetRef: "@contract",
    }),
  );

  const adminUsername = provision(variable({ name: "ADMIN_USERNAME" })); // Name the admin signs in with.
  const adminPassword = provision(variable.secret({ name: "ADMIN_PASSWORD" })); // Password the admin signs in with.

  provision(web, {
    deps: { db },
    input: { adminUsername, adminPassword },
  });
});
