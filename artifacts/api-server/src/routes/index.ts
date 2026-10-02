import { Router, type IRouter } from "express";
import platformRouter from "./platform";
import publicRouter from "./public";

const router: IRouter = Router();

router.use(publicRouter);
router.use(platformRouter);

export default router;
