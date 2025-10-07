import express, { Request, Response, NextFunction } from 'express';
import { getEmployees, getConfigurationStatus } from '../lib/komboClient';

const router: express.Router = express.Router();

/* GET all employees */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await getEmployees();
    console.log('🔍 Employees:', result);
    res.json(result);
  } catch (error: any) {
    console.error('Error fetching employees:', error);
    res.status(500).json({
      error: 'Failed to fetch employees',
      message: error.message || 'Unknown error occurred'
    });
  }
});


/* GET configuration status */
router.get('/status/config', (req: Request, res: Response) => {
  const status = getConfigurationStatus();
  res.json({
    success: true,
    configuration: status
  });
});

export default router;
