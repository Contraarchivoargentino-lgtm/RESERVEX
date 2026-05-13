import path from "node:path";
import { writeWebDeploymentExports } from "./lib/write-web-deployment-exports";

const root = path.resolve(__dirname, "..", "..");
writeWebDeploymentExports(root);
console.log("Sincronizado apps/web/src/generated desde deployments/*.json");
