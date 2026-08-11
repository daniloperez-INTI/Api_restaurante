const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// POST /api/v1/reservaciones -> Crear reservación (valida disponibilidad)
const crearReservacion = async (req, res) => {
  try {
    const { mesaId, fecha, personas } = req.body;
    const usuarioId = req.usuario.id; // Extraído del token por el middleware

    // 1. Verificar si la mesa existe y está disponible globalmente
    const mesa = await prisma.mesa.findUnique({
      where: { id: Number(mesaId) }
    });

    if (!mesa || !mesa.disponible) {
      return res.status(400).json({ error: 'La mesa no existe o no está disponible' });
    }

    // 2. Validar que la capacidad de la mesa sea suficiente
    if (personas > mesa.capacidad) {
      return res.status(400).json({ 
        error: `La mesa seleccionada solo tiene capacidad para ${mesa.capacidad} personas` 
      });
    }

    // 3. Validar disponibilidad de horario (que no exista otra reservación en la misma fecha/mesa)
    const reservacionExistente = await prisma.reservacion.findFirst({
      where: {
        mesaId: Number(mesaId),
        fecha: new Date(fecha),
        estado: { not: 'CANCELADA' }
      }
    });

    if (reservacionExistente) {
      return res.status(400).json({ error: 'La mesa ya está reservada para la fecha y hora seleccionada' });
    }

    // 4. Crear la reservación
    const nuevaReservacion = await prisma.reservacion.create({
      data: {
        usuarioId:number(req.ususario.id),
        mesaId: Number(mesaId),
        fecha: new Date(fecha),
        personas: Number(personas),
        estado: 'PENDIENTE'
      }
    });

    res.status(201).json({
      mensaje: 'Reservación creada con éxito',
      reservacion: nuevaReservacion
    });
  } catch (error) {
    // ⬇️ AGREGA ESTAS DOS LÍNEAS AQUÍ ⬇️
    console.log("================ ERRORES DE PRISMA ================");
    console.error(error); 
    console.log("==================================================");

    // Devuelve la respuesta HTTP para Thunder Client

    res.status(500).json({ error: 'Error al crear la reservación' });
  }
};

// GET /api/v1/reservaciones/mis -> Mis reservaciones (Cliente autenticado)
const obtenerMisReservaciones = async (req, res) => {
  try {
    const usuarioId = req.usuario.id;

    const misReservaciones = await prisma.reservacion.findMany({
      where: { usuarioId },
      include: { mesa: true } // Incluye detalles de la mesa reservada
    });

    res.status(200).json(misReservaciones);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener tus reservaciones' });
  }
};

// GET /api/v1/reservaciones -> Todas las reservaciones con filtros (Admin)
const obtenerTodasReservaciones = async (req, res) => {
  try {
    const { estado, fecha } = req.query;

    // Filtros opcionales
    const filtros = {};
    if (estado) filtros.estado = estado;
    if (fecha) filtros.fecha = new Date(fecha);

    const reservaciones = await prisma.reservacion.findMany({
      where: filtros,
      include: {
        usuario: { select: { id: true, nombre: true, email: true } },
        mesa: true
      }
    });

    res.status(200).json(reservaciones);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener la lista de reservaciones' });
  }
};

// PUT /api/v1/reservaciones/:id/estado -> Cambiar estado de reservación (Admin)
const cambiarEstadoReservacion = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { estado } = req.body; // 'CONFIRMADA', 'CANCELADA', 'FINALIZADA', etc.

    const reservacionExistente = await prisma.reservacion.findUnique({ where: { id } });

    if (!reservacionExistente) {
      return res.status(404).json({ error: 'Reservación no encontrada' });
    }

    const reservacionActualizada = await prisma.reservacion.update({
      where: { id },
      data: { estado }
    });

    res.status(200).json({
      mensaje: 'Estado de reservación actualizado',
      reservacion: reservacionActualizada
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar el estado de la reservación' });
  }
};

// DELETE /api/v1/reservaciones/:id -> Cancelar propia reservación (Cliente)
const cancelarPropiaReservacion = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const usuarioId = req.usuario.id;

    const reservacion = await prisma.reservacion.findUnique({ where: { id } });

    if (!reservacion) {
      return res.status(404).json({ error: 'Reservación no encontrada' });
    }

    // Validar que la reservación pertenezca al usuario autenticado
    if (reservacion.usuarioId !== usuarioId) {
      return res.status(403).json({ error: 'No tienes permiso para cancelar esta reservación' });
    }

    // Soft delete/cancelación mediante cambio de estado
    const reservacionCancelada = await prisma.reservacion.update({
      where: { id },
      data: { estado: 'CANCELADA' }
    });

    res.status(200).json({
      mensaje: 'Reservación cancelada correctamente',
      reservacion: reservacionCancelada
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al cancelar la reservación' });
  }
};

module.exports = {
  crearReservacion,
  obtenerMisReservaciones,
  obtenerTodasReservaciones,
  cambiarEstadoReservacion,
  cancelarPropiaReservacion
};