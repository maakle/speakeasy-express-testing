import express, { Request, Response, NextFunction } from 'express';
import { komboClient } from '../lib/komboClient';

const router: express.Router = express.Router();

/* GET all employees */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await komboClient().getEmployees();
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

/* GET employee by ID */
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const employeeId = req.params.id;
    const result = await komboClient().getEmployeeById(employeeId);
    return res.json(result);
  } catch (error: any) {
    console.error('Error fetching employee:', error);
    
    if (error.message.includes('not found')) {
      return res.status(404).json({
        error: 'Employee not found',
        message: error.message
      });
    } else {
      return res.status(500).json({
        error: 'Failed to fetch employee',
        message: error.message || 'Unknown error occurred'
      });
    }
  }
});

/* GET employees with pagination */
router.get('/page/:page', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.params.page, 10);
    const pageSize = parseInt(req.query.pageSize as string, 10) || 100;
    
    if (isNaN(page) || page < 1) {
      return res.status(400).json({
        error: 'Invalid page number',
        message: 'Page must be a positive integer'
      });
    }

    const result = await komboClient().getEmployeesByPage(page, pageSize);
    return res.json(result);
  } catch (error: any) {
    console.error('Error fetching employees by page:', error);
    return res.status(500).json({
      error: 'Failed to fetch employees',
      message: error.message || 'Unknown error occurred'
    });
  }
});

/* GET configuration status */
router.get('/status/config', (req: Request, res: Response) => {
  const status = komboClient().getConfigurationStatus();
  res.json({
    success: true,
    configuration: status
  });
});

export default router;
