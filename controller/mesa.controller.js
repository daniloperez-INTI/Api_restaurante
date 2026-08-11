const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Método para obtener todas las mesas
const obtenerMesas = async (req, res) => {
  try {
    const lista_mesas = await prisma.mesa.findMany();
    res.status(200).json(lista_mesas);
  } catch (error) {
   // ESTA LÍNEA TE DIRÁ LA VERDAD EN LA TERMINAL
    console.error("Error en DB:", error); 
    
    // Y esto te dará un pista en Postman/Navegador
    res.status(500).json({ error: 'Error al obtener las mesas', detalle: error.message });
  }
};

// Función para obtener una mesa por id (renombrada a obtenerMesaById)
const obtenerMesaById = async (req, res) => {
  try {
    const idMesa = Number(req.params.id);
    const mesa = await prisma.mesa.findUnique({
      where: { id: idMesa },
    });

    if (!mesa) {
      return res.status(404).json({ error: 'Mesa no encontrada' });
    }

    res.status(200).json(mesa);
  } catch (error) {
    res.status(500).json({ error: 'Error al buscar la mesa' });
  }
};

// Función para crear una mesa
const crearMesa = async (req, res) => {
  try {
    const { numero, capacidad, disponible } = req.body;
    const nuevaMesa = await prisma.mesa.create({
      data: {
        numero,
        capacidad,
        disponible
      },
    });

    res.status(201).json({ 
      message: 'Mesa creada correctamente', 
      mesa: nuevaMesa 
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al crear la mesa' });
  }
};

// Funciones adicionales requeridas por mesa.routes.js
//const actualizarMesa = async (req, res) => {
 // res.status(501).json({ mensaje: 'Pendiente de implementar' });
//};

//const desactivarMesa = async (req, res) => {
// res.status(501).json({ mensaje: 'Pendiente de implementar' });
//};

// PUT /api/v1/mesas/:id -> Actualizar datos de mesa (Admin)
const actualizarMesa = async (req, res) => {
  try {
    const idMesa = Number(req.params.id);
    const { numero, capacidad, disponible } = req.body;

    // Verificar si la mesa existe
    const mesaExiste = await prisma.mesas.findUnique({
      where: { id: idMesa }
    });

    if (!mesaExiste) {
      return res.status(404).json({ error: 'Mesa no encontrada' });
    }

    const mesaActualizada = await prisma.mesas.update({
      where: { id: idMesa },
      data: {
        numero,
        capacidad,
        disponible
      },
    });

    res.status(200).json({
      message: 'Mesa actualizada correctamente',
      mesa: mesaActualizada
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar la mesa' });
  }
};

// DELETE /api/v1/mesas/:id -> Desactivar mesa / Soft Delete (Admin)
const desactivarMesa = async (req, res) => {
  try {
    const idMesa = Number(req.params.id);

    // Verificar si la mesa existe
    const mesaExiste = await prisma.mesas.findUnique({
      where: { id: idMesa }
    });

    if (!mesaExiste) {
      return res.status(404).json({ error: 'Mesa no encontrada' });
    }

    // Soft delete: no eliminamos de la BD, solo cambiamos disponible a false
    const mesaDesactivada = await prisma.mesas.update({
      where: { id: idMesa },
      data: { disponible: false },
    });

    res.status(200).json({
      message: 'Mesa desactivada correctamente',
      mesa: mesaDesactivada
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al desactivar la mesa' });
  }
};
module.exports = {
  obtenerMesas,
  obtenerMesaById,
  crearMesa,
  actualizarMesa,
  desactivarMesa
};