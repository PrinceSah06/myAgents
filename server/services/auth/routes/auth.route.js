import {Router} from 'express'
import { login, logOut } from '../controllers/auth.contoller.js';

const router = Router()

router.post("/login", login)
router.post("/logout", logOut)





export default router
