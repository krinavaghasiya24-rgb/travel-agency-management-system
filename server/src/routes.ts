import { Router } from "express";
import { bookingsRouter } from "./bookings";
import { bookingActionsRouter } from "./bookingActions";
import { packagesRouter } from "./packages";
import { auditRouter } from "./audit";

export const router = Router();

router.use(bookingsRouter);
router.use(bookingActionsRouter);
router.use(packagesRouter);
router.use(auditRouter);

// END