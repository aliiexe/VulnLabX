/**
 * Intentionally vulnerable challenge endpoints.
 * LOCAL USE ONLY. These routes contain vulnerable code for CTF training.
 * Each handler may return the user-specific flag when the vulnerability is exploited.
 */

import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.js";
import { sqlInjection } from "./sql-injection.js";
import { xss } from "./xss.js";
import { idor } from "./idor.js";
import { pathTraversal } from "./path-traversal.js";
import { csrf } from "./csrf.js";
import { ssrf } from "./ssrf.js";
import { securityMisconfig } from "./security-misconfig.js";
import { cryptoFailures } from "./crypto-failures.js";
import { errorHandling } from "./error-handling.js";
import { logging } from "./logging.js";
import { commandInjection } from "./command-injection.js";
import { fileUpload } from "./file-upload.js";
import { openRedirect } from "./open-redirect.js";
import { deserialization } from "./deserialization.js";

const vulnRouter = Router();

// Require auth so we can compute user-specific flags when vulnerability is exploited
vulnRouter.use(authMiddleware);

vulnRouter.use("/sql-injection", sqlInjection);
vulnRouter.use("/xss", xss);
vulnRouter.use("/idor", idor);
vulnRouter.use("/path-traversal", pathTraversal);
vulnRouter.use("/csrf", csrf);
vulnRouter.use("/ssrf", ssrf);
vulnRouter.use("/security-misconfig", securityMisconfig);
vulnRouter.use("/crypto-failures", cryptoFailures);
vulnRouter.use("/error-handling", errorHandling);
vulnRouter.use("/logging", logging);
vulnRouter.use("/command-injection", commandInjection);
vulnRouter.use("/file-upload", fileUpload);
vulnRouter.use("/open-redirect", openRedirect);
vulnRouter.use("/deserialization", deserialization);

export { vulnRouter };
