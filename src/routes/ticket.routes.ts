import { Router } from 'express';
import s from '../services/ticket.service';

const router = Router();
router.get('/', async (req, res, next) => { try { res.json({ data: await s.getAll(req.query.statusId as string, req.query.sort as any) }) } catch (e) { next(e) } });
router.get('/stats/all', async (req, res, next) => { try { res.json({ data: await s.getStats() }) } catch (e) { next(e) } });
router.get('/search/query', async (req, res, next) => { try { res.json({ data: await s.search(req.query.q as string || '') }) } catch (e) { next(e) } });
router.get('/:id', async (req, res, next) => { try { res.json({ data: await s.getById(req.params.id) }) } catch (e) { next(e) } });
router.get('/:id/details', async (req, res, next) => { try { res.json({ data: await s.getDetails(req.params.id) }) } catch (e) { next(e) } });
router.post('/', async (req, res, next) => { try { res.status(201).json({ data: await s.create(req.body) }) } catch (e) { next(e) } });
router.put('/:id', async (req, res, next) => { try { res.json({ data: await s.update(req.params.id, req.body) }) } catch (e) { next(e) } });
router.delete('/:id', async (req, res, next) => { try { await s.delete(req.params.id); res.status(204).send() } catch (e) { next(e) } });
export default router;
