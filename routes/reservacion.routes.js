const express = require('express');
const router = express.Router();

const {
  crearReservacion,
  obtenerMisReservaciones,
  obtenerTodasReservaciones,
  cambiarEstadoReservacion,
  cancelarPropiaReservacion
} = require('../controller/reservacion.controller');

const { verificarToken, verificarAdmin } = require('../middleware/auth.middleware');

// Rutas de Cliente (requieren únicamente estar autenticado)
router.post('/', verificarToken, crearReservacion);
router.get('/mis', verificarToken, obtenerMisReservaciones);
router.delete('/:id', verificarToken, cancelarPropiaReservacion);

// Rutas de Administrador (requieren token y rol ADMIN)
router.get('/', verificarToken, verificarAdmin, obtenerTodasReservaciones);
router.put('/:id/estado', verificarToken, verificarAdmin, cambiarEstadoReservacion);

module.exports = router;