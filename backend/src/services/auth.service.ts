import bcrypt from 'bcryptjs';
import { User, UserRole } from '../models/User';
import { AppError } from '../utils/AppError';
import { signToken } from '../utils/jwt';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: 'participant' | 'organizer';
  phone?: string;
  organizationName?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

function sanitizeUser(user: {
  _id: unknown;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  organizationName?: string;
  bio?: string;
  avatarUrl?: string;
  status: string;
  createdAt?: Date;
}) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    organizationName: user.organizationName,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    status: user.status,
    createdAt: user.createdAt,
  };
}

export async function registerUser(input: RegisterInput) {
  const existing = await User.findOne({ email: input.email.toLowerCase() });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  const user = await User.create({
    name: input.name,
    email: input.email.toLowerCase(),
    passwordHash,
    role: input.role,
    phone: input.phone,
    organizationName: input.organizationName,
    status: 'active',
  });

  const token = signToken({
    userId: user._id.toString(),
    role: user.role,
    email: user.email,
  });

  return { token, user: sanitizeUser(user) };
}

export async function loginUser(input: LoginInput) {
  const user = await User.findOne({ email: input.email.toLowerCase() }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }
  if (user.status === 'suspended') {
    throw new AppError('Your account has been suspended. Please contact support.', 403);
  }

  const isMatch = await bcrypt.compare(input.password, user.passwordHash);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signToken({
    userId: user._id.toString(),
    role: user.role,
    email: user.email,
  });

  return { token, user: sanitizeUser(user) };
}

export async function getUserProfile(userId: string) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found.', 404);
  }
  return sanitizeUser(user);
}

export async function updateUserProfile(
  userId: string,
  updates: { name?: string; phone?: string; organizationName?: string; bio?: string }
) {
  const user = await User.findByIdAndUpdate(userId, { $set: updates }, { new: true, runValidators: true });
  if (!user) {
    throw new AppError('User not found.', 404);
  }
  return sanitizeUser(user);
}
