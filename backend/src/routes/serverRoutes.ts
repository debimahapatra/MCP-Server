import { Router } from 'express';
import * as serverController from '../controllers/serverController';

const router = Router();

// CRUD
router.post('/', serverController.createServer);
router.get('/', serverController.listServers);
router.get('/:id', serverController.getServer);
router.put('/:id', serverController.updateServer);
router.delete('/:id', serverController.deleteServer);

// Deployment
router.post('/:id/deploy', serverController.deployServer);
router.post('/:id/undeploy', serverController.undeployServer);
router.get('/:id/status', serverController.getServerStatus);
router.get('/:id/logs', serverController.getServerLogs);

export default router;
