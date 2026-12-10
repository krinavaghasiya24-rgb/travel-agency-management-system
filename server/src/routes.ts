import { Router } from "express";
import { bookingsRouter } from "./bookings";
import { bookingActionsRouter } from "./bookingActions";
import { packagesRouter } from "./packages";
import { auditRouter } from "./audit";
import { cancelGuard, customerBookingGuard, requireAuth, requireRole } from "./auth";

export const router = Router();

const staff = requireRole("admin", "manager", "agent");
const management = requireRole("admin", "manager");

// These lines only check who is calling; the real handlers follow below.
router.get("/bookings", staff);
router.post("/bookings", requireAuth, customerBookingGuard);
router.post("/bookings/:id/cancel", requireAuth, cancelGuard);
router.post("/bookings/:id/confirm", staff);
router.get("/audit", management);

router.use(bookingsRouter);
router.use(bookingActionsRouter);
router.use(packagesRouter);
router.use(auditRouter);

// END