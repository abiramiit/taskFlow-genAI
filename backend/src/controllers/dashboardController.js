import { getUserDashboardStats } from '../services/dashboardService.js';

/**
 * GET /api/dashboard/stats
 */
export async function getDashboardStats(req, res, next) {
  try {
    const stats = await getUserDashboardStats(req.user._id);
    return res.status(200).json({
      success: true,
      stats,
    });
  } catch (error) {
    return next(error);
  }
}
