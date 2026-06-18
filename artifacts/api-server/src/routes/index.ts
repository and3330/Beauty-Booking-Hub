import { Router, type IRouter } from "express";
import healthRouter from "./health";
import membersRouter from "./members";
import servicesRouter from "./services";
import productsRouter from "./products";
import appointmentsRouter from "./appointments";
import dashboardRouter from "./dashboard";
import openaiRouter from "./openai";
import meRouter from "./me";
import {
  requireAuth,
  requireAdmin,
  requireAdminForWrites,
} from "../middlewares/requireAuth";

const router: IRouter = Router();

router.use(healthRouter);

// AI Q&A is a public, customer-facing feature available to guests.
router.use(openaiRouter);

// Path-scoped access guards (applied before the resource routers below).
// Customer self-service (profile, points, own bookings) requires login.
router.use("/me", requireAuth);
// Storefront catalogue: guests can browse (GET); only admins may edit.
router.use("/services", requireAdminForWrites);
router.use("/products", requireAdminForWrites);
// Store management is restricted to admin accounts.
router.use("/members", requireAdmin);
router.use("/appointments", requireAdmin);
router.use("/dashboard", requireAdmin);

router.use(meRouter);
router.use(servicesRouter);
router.use(productsRouter);
router.use(membersRouter);
router.use(appointmentsRouter);
router.use(dashboardRouter);

export default router;
