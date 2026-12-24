import { type } from "arktype";
import { field, secretString } from "@prisma/composer/arktype";
import nextjsBuild from "@prisma/composer/nextjs";
import { compute } from "@prisma/composer-prisma-cloud";
import { dataContract, postgres } from "@prisma/composer-prisma-cloud/orm";
import contractJson from "./src/prisma/contract.json" with { type: "json" };
import type { Contract } from "./src/prisma/contract";

export const catalogData = dataContract<Contract>(contractJson);

const web = compute({
  name: "web",
  deps: { db: postgres(catalogData) },
  input: type({
    "adminUsername?": field(type("string")),
    "adminPassword?": secretString(),
  }),
  build: nextjsBuild({ module: import.meta.url, appDir: "." }),
});

export default web;
