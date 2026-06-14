import { FastifyReply, FastifyRequest, RouteHandlerMethod } from 'fastify';
import User from '../models/User'; 
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import logger from '../utils/logger';

// הגדרת השדות הצפויים בבקשות
interface RegisterBody {
  name: string;
  email: string;
  password: string;
  role?: string;
}

interface LoginBody {
  email: string;
  password: string;
}

// הרשמת משתמש חדש
export const register = async (req: FastifyRequest<{ Body: RegisterBody }>, reply: FastifyReply) => {
  try {
    const { name, email, password, role } = req.body as RegisterBody;

    if (!email) {
      return reply.code(400).send({ error: 'Email is required' });
    }

    const emailString = email as string;

    // 1. בדיקה אם המשתמש כבר קיים
    const userExists = await User.findOne({ email: emailString } as any);
    if (userExists) {
      return reply.code(400).send({ error: 'Email already registered' });
    }

    // 2. הצפנת הסיסמה
    if (!password) {
      return reply.code(400).send({ error: 'Password is required' });
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. יצירת המשתמש ושמירה בדאטהבייס
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role: role || 'developer'
    });

    await newUser.save();

    return reply.code(201).send({ message: 'User registered successfully!' });
  } catch (error) {
    return reply.code(500).send({ error: 'Server error during registration' });
  }
};

// התחברות משתמש קיים
export const login = async (req: FastifyRequest<{ Body: LoginBody }>, reply: FastifyReply) => {
  try {
    logger.debug({ body: req.body, headers: req.headers }, 'Login request received');
    
    const { email, password } = req.body as LoginBody;
    const emailString = email as string;

    logger.debug({ email: email ? email : null, passwordProvided: !!password }, 'Destructured login payload');
    
    if (!email || !password) {
      logger.warn({ email, passwordProvided: !!password }, 'Missing email or password');
      return reply.code(400).send({ error: 'Email and password are required' });
    }

    // 1. חיפוש המשתמש לפי אימייל
    logger.debug({ email: emailString }, 'Searching for user by email');
    const user = await User.findOne({ email: emailString } as any);
    if (!user) {
      logger.info({ email: emailString }, 'User not found for email');
      return reply.code(400).send({ error: 'Invalid email or password' });
    }
    logger.debug({ userId: user._id }, 'User found for login');

    // 2. בדיקת התאמת סיסמה
    logger.debug('Verifying password...');
    if (!password || !user.password) {
      logger.warn({ passwordProvided: !!password, userHasPassword: !!user.password }, 'Missing password or user password');
      return reply.code(400).send({ error: 'Invalid email or password' });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      logger.info({ userId: user._id }, 'Password mismatch on login');
      return reply.code(400).send({ error: 'Invalid email or password' });
    }
    logger.debug({ userId: user._id }, 'Password verified successfully');

    // 3. יצירת JWT Token - תיקון: גישה בטוחה ל-process.env שעוקפת את מגבלת הטיפוסים
    logger.debug('Creating JWT token');
    const secretKey = process.env['JWT_SECRET'] || 'secret';

    const token = jwt.sign(
      { id: user._id, role: user.role },
      secretKey,
      { expiresIn: '1d' }
    );

    const responseData = {
      message: 'Login successful',
      token,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role }
    };
    
    logger.info({ user: responseData.user._id }, 'Login successful');
    return reply.code(200).send(responseData);
  } catch (error) {
    logger.error({ err: error }, 'Server error during login');
    return reply.code(500).send({ error: 'Server error during login' });
  }
};

export const getUsers = async (req: FastifyRequest, reply: FastifyReply) => {
  try {
    if (!req.user) {
      return reply.code(401).send({ error: 'Access denied. No authenticated user.' });
    }

    const requesterId = req.user.id;
    const requesterRole = req.user.role;

    if (requesterRole === 'manager') {
      const users = await User.find().select('-password').populate('teamLeadId', 'name email role');
      return reply.code(200).send(users);
    }

    if (requesterRole === 'teamLead') {
      const teamLead = await User.findById(requesterId).select('-password');
      const developers = await User.find({ teamLeadId: requesterId }).select('-password');
      return reply.code(200).send([teamLead, ...developers]);
    }

    const developer = await User.findById(requesterId).select('-password');
    return reply.code(200).send(developer ? [developer] : []);
  } catch (error) {
    logger.error({ err: error }, '[userController] Error fetching users');
    return reply.code(500).send({ error: 'Server error while fetching users' });
  }
};

export const updateProfile: RouteHandlerMethod = async (
  req: FastifyRequest,
  reply: FastifyReply
) => {
  try {
    if (!req.user) {
      return reply.code(401).send({ error: 'Access denied. No authenticated user.' });
    }

    const { name, email, password } = req.body as { name?: string; email?: string; password?: string };
    const userId = req.user.id;
    const updateData: { name?: string; email?: string; password?: string } = {};

    if (name) updateData.name = name;
    if (email) {
      const existingUser = await User.findOne({ email: email as string, _id: { $ne: userId } } as any);
      if (existingUser) {
        return reply.code(400).send({ error: 'Email already in use.' });
      }
      updateData.email = email;
    }

    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const updatedUser = await User.findByIdAndUpdate(userId, updateData, {
      new: true,
      runValidators: true,
    })
      .select('-password')
      .populate('teamLeadId', 'name email role');

    if (!updatedUser) {
      return reply.code(404).send({ error: 'User not found.' });
    }

    return reply.code(200).send(updatedUser);
  } catch (error) {
    logger.error({ err: error }, '[userController] Error updating profile');
    return reply.code(500).send({ error: 'Server error while updating profile' });
  }
};

export const updateUserRole: RouteHandlerMethod = async (
  req: FastifyRequest,
  reply: FastifyReply
) => {
  try {
    const { id } = req.params as { id: string };
    const { role, teamLeadId } = req.body as { role?: string; teamLeadId?: string };

    if (!role || !['manager', 'teamLead', 'developer'].includes(role)) {
      return reply.code(400).send({ error: 'Invalid role value.' });
    }

    // Fetch the current user to check for role change
    const currentUser = await User.findById(id);
    if (!currentUser) {
      return reply.code(404).send({ error: 'User not found.' });
    }

    const updateData: { role: string; teamLeadId?: null | string } = { role };

    // If role is being changed to 'teamLead', clear the teamLeadId
    if (role === 'teamLead') {
      updateData.teamLeadId = null;
    }

    // If role is being changed to 'developer', require teamLeadId
    if (role === 'developer') {
      if (!teamLeadId) {
        return reply.code(400).send({ error: 'A team lead must be assigned to a new developer.' });
      }

      // Verify the provided teamLeadId exists and is actually a teamLead
      const teamLead = await User.findById(teamLeadId);
      if (!teamLead || teamLead.role !== 'teamLead') {
        return reply.code(400).send({ error: 'Invalid team lead ID or user is not a team lead.' });
      }

      updateData.teamLeadId = teamLeadId;
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    )
      .select('-password')
      .populate('teamLeadId', 'name email role');

    if (!updatedUser) {
      return reply.code(404).send({ error: 'User not found.' });
    }

    return reply.code(200).send(updatedUser);
  } catch (error) {
    logger.error({ err: error }, '[userController] Error updating user role');
    return reply.code(500).send({ error: 'Server error while updating user role' });
  }
};

export const getMe = async (req: FastifyRequest, reply: FastifyReply) => {
  try {
    if (!req.user) {
      return reply.code(401).send({ error: 'Access denied. No authenticated user.' });
    }

    const user = await User.findById(req.user.id)
      .select('-password')
      .populate('teamLeadId', 'name email role');
    if (!user) {
      return reply.code(404).send({ error: 'User not found.' });
    }

    return reply.code(200).send({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      teamLeadId: user.teamLeadId,
    });
  } catch (error) {
    logger.error({ err: error }, 'Server error during getMe');
    return reply.code(500).send({ error: 'Server error during getMe' });
  }
};