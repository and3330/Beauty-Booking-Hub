import { Router, type IRouter } from "express";
import healthRouter from "./health";
import membersRouter from "./members";
import servicesRouter from "./services";
import productsRouter from "./products";
import appointmentsRouter from "./appointments";
import dashboardRouter from "./dashboard";
import openaiRouter from "./openai";
import { requireAuthForWrites } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.use(healthRouter);

// AI Q&A is a public, customer-facing feature available to guests.
router.use(openaiRouter);

// Guests can browse (GET); creating/editing/deleting requires login.
router.use(requireAuthForWrites);
router.use(membersRouter);
router.use(servicesRouter);
router.use(productsRouter);
router.use(appointmentsRouter);
router.use(dashboardRouter);

export default router;
