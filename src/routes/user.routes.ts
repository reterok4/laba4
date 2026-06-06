import { Router } from 'express';
import s from '../services/user.service';

const router = Router();
router.get('/', async (req, res, next) => { try { res.json({ data: await s.getAll() }) } catch (e) { next(e) } });
router.get('/:id', async (req, res, next) => { try { res.json({ data: await s.getById(req.params.id) }) } catch (e) { next(e) } });
router.post('/', async (req, res, next) => { try { res.status(201).json({ data: await s.create(req.body) }) } catch (e) { next(e) } });
router.delete('/:id', async (req, res, next) => { try { await s.delete(req.params.id); res.status(204).send() } catch (e) { next(e) } });
export default router;