import { Router, Request, Response } from "express";
import { prisma } from "../../database/src/lib/prisma";
import { 
  updateAvatar, 
  deleteAvatar, 
  searchUsers, 
  getUserStats, 
  getAllUsers, 
  deleteUser, 
  updateUserPoints,
  getUsersByFaction,
  removeFromFaction
} from "../controllers/user.controller";
import { updateProfile } from "../controllers/user.controller";
import { requireAuth, requireAdmin } from "../middlewares/auth.middleware";
import { validateUpdateProfile } from "../validators/auth.validator";

const userTestRouter = Router();

// Rutas protegidas (requieren autenticación)
userTestRouter.put("/avatar", requireAuth, updateAvatar);
userTestRouter.delete("/avatar", requireAuth, deleteAvatar);
userTestRouter.get("/search", requireAuth, searchUsers);

// Rutas de administración (requieren admin)
userTestRouter.get("/stats", requireAuth, requireAdmin, getUserStats);
userTestRouter.get("/all", requireAuth, requireAdmin, getAllUsers);
userTestRouter.get("/faction/:factionId", requireAuth, requireAdmin, getUsersByFaction);
userTestRouter.delete("/:id", requireAuth, requireAdmin, deleteUser);
userTestRouter.delete("/:userId/faction", requireAuth, requireAdmin, removeFromFaction);
userTestRouter.put("/:id/points", requireAuth, requireAdmin, updateUserPoints);

userTestRouter.get("/test", async (req: Request, res: Response) => {
  try {
    // Obtener el primer usuario real de la base de datos
    const user = await prisma.user.findFirst();
    if (!user) {
      return res.status(404).json({ success: false, message: "No hay usuarios en la base de datos." });
    }
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error al obtener usuario.", error });
  }
});

// Actualizar perfil del usuario autenticado
userTestRouter.put("/me", requireAuth, validateUpdateProfile, updateProfile);

export default userTestRouter;
