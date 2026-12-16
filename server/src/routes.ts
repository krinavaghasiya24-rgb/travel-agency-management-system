import { Router } from "express";
import { bookingsRouter } from "./bookings";
import { bookingActionsRouter } from "./bookingActions";
import { packagesRouter } from "./packages";
import { auditRouter } from "./audit";
import { quoteRouter } from "./quote";
import { myBookingsRouter } from "./myBookings";
import { enquiriesRouter } from "./enquiries";
import { paymentsRouter } from "./payments";
import { manageRouter } from "./manage";
import { rescheduleRouter } from "./reschedule";
import { customersRouter } from "./customers";
import { reviewsRouter } from "./reviews";
import { dashboardRouter } from "./dashboard";
import { couponsRouter } from "./coupons";
import { destinationsRouter } from "./destinations";
import { vendorsRouter } from "./vendors";
import { adminToolsRouter } from "./adminTools";
import { cancelGuard, customerBookingGuard, requireAuth, requireRole } from "./auth";

export const router = Router();

const staff = requireRole("admin", "manager", "agent");
const management = requireRole("admin", "manager");

// These lines only check who is calling; the real handlers follow below.
router.get("/bookings", staff);
router.post("/bookings", requireAuth, customerBookingGuard);
router.post("/bookings/:id/cancel", requireAuth, cancelGuard);
router.post("/bookings/:id/confirm", staff);
router.post("/bookings/:id/complete", staff);
router.get("/bookings/:id/reschedule-options", staff);
router.post("/bookings/:id/reschedule", staff);
router.get("/coupons/check", requireAuth);
router.get("/audit", management);
router.get("/enquiries", staff);
router.post("/enquiries/:id/status", staff);
router.use("/manage", management);
router.use("/dashboard", management);
router.get("/customers", staff);
router.get("/customers/:id/bookings", staff);
router.post("/customers", management);
router.post("/customers/:id", management);
router.post("/customers/:id/delete", management);
router.get("/vendors", staff);
router.get("/vendors/:id/blocks", staff);
router.post("/vendors", management);
router.post("/vendors/:id/active", management);
router.post("/vendors/:id/delete", management);
router.post("/vendors/:id/blocks", management);
router.post("/vendor-blocks/:id/delete", management);
router.use("/admin", requireRole("admin"));

router.use(bookingsRouter);
router.use(bookingActionsRouter);
router.use(packagesRouter);
router.use(auditRouter);
router.use(quoteRouter);
router.use(myBookingsRouter);
router.use(enquiriesRouter);
router.use(paymentsRouter);
router.use(manageRouter);
router.use(rescheduleRouter);
router.use(customersRouter);
router.use(reviewsRouter);
router.use(dashboardRouter);
router.use(couponsRouter);
router.use(destinationsRouter);
router.use(vendorsRouter);
router.use(adminToolsRouter);

// END