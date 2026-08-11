const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../prisma/cliente');

const SECRET = 'clave_secreta_123';

// POST /api/v1/auth/register
const registro = async (req, res) => {
  try {
    const { nombre, correo, password, rol } = req.body;

    if (!correo || !password) {
      return res.status(400).json({ error: 'El correo y la contraseña son requeridos' });
    }

    // Verificar si el correo ya existe
    const existe = await prisma.usuario.findUnique({
      where: { correo }
    });

    if (existe) {
      return res.status(400).json({ error: 'El correo ya está registrado' });
    }

    // Hash de la contraseña
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Crear el nuevo usuario
    const nuevoUsuario = await prisma.usuario.create({
      data: {
        nombre,
        correo,
        password: passwordHash,
        rol: rol || 'CLIENTE'
      }
    });

    res.status(201).json({
      mensaje: 'Usuario registrado correctamente',
      usuario: {
        id: nuevoUsuario.id,
        nombre: nuevoUsuario.nombre,
        correo: nuevoUsuario.correo,
        rol: nuevoUsuario.rol
      }
    });
  } catch (error) {
    console.error("Error en registro:", error);
    res.status(500).json({ error: 'Error al registrar el usuario' });
  }
};

// POST /api/v1/auth/login
const login = async (req, res) => {
  try {
    const { correo, password } = req.body;

    if (!correo || !password) {
      return res.status(400).json({ error: 'Correo y contraseña son requeridos' });
    }

    const usuario = await prisma.usuario.findUnique({
      where: { correo }
    });

    if (!usuario) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const esValido = await bcrypt.compare(password, usuario.password);
    if (!esValido) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      { id: usuario.id, correo: usuario.correo, rol: usuario.rol },
      process.env.JWT_SECRET || SECRET,
      { expiresIn: '2h' }
    );

    res.status(200).json({
      mensaje: 'Inicio de sesión exitoso',
      token
    });
  } catch (error) {
    console.error("Error en login:", error);
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
};

module.exports = {
  registro,
  login
};