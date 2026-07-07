import { prisma } from '../config/prisma.js';

export const countUsers = async () => {
  return await prisma.user.count();
};

export const findUserByEmail = async (email) => {
  const primaryMatch = await prisma.user.findFirst({
    where: { email }
  });
  if (primaryMatch) return primaryMatch;

  const secondaryMatchIds = await prisma.$queryRaw`
    SELECT id FROM "users"
    WHERE EXISTS (
      SELECT 1 FROM json_each("users"."secondary_emails") WHERE value = ${email}
    )
    LIMIT 1
  `;
  
  if (secondaryMatchIds.length > 0) {
    return await prisma.user.findUnique({
      where: { id: secondaryMatchIds[0].id }
    });
  }
  return null;
};

export const findUserById = async (id) => {
  return await prisma.user.findUnique({
    where: { id }
  });
};

export const insertUser = async (id, firstname, lastname, email, passwordHash, language, createdAt, updatedAt) => {
  return await prisma.user.create({
    data: {
      id,
      firstname,
      lastname,
      email,
      password_hash: passwordHash,
      language,
      created_at: createdAt,
      updated_at: updatedAt
    }
  });
};

export const findSessionsByUser = async (userId) => {
  return await prisma.session.findMany({
    where: {
      user_id: userId,
      revoked: 0
    }
  });
};

export const findSessionById = async (id) => {
  return await prisma.session.findUnique({
    where: { id }
  });
};

export const revokeSession = async (sessionId) => {
  return await prisma.session.update({
    where: { id: sessionId },
    data: { revoked: 1 }
  });
};

export const revokeSessionByIdAndUser = async (sessionId, userId) => {
  return await prisma.session.updateMany({
    where: {
      id: sessionId,
      user_id: userId
    },
    data: { revoked: 1 }
  });
};

export const insertSession = async (id, userId, refreshTokenHash, userAgent, expiresAt, createdAt) => {
  return await prisma.session.create({
    data: {
      id,
      user_id: userId,
      refresh_token_hash: refreshTokenHash,
      user_agent: userAgent,
      expires_at: expiresAt,
      created_at: createdAt
    }
  });
};

export const purgeStaleSessions = async (userId, now) => {
  return await prisma.session.deleteMany({
    where: {
      user_id: userId,
      OR: [
        { revoked: 1 },
        { expires_at: { lt: now } }
      ]
    }
  });
};

export const listSessions = async (userId) => {
  return await prisma.session.findMany({
    where: { user_id: userId },
    select: {
      id: true,
      scope: true,
      user_agent: true,
      expires_at: true,
      created_at: true,
      revoked: true
    },
    orderBy: {
      created_at: 'desc'
    }
  });
};

export const isActiveSession = async (id, userId, now) => {
  return await prisma.session.findFirst({
    where: {
      id,
      user_id: userId,
      revoked: 0,
      expires_at: { gt: now }
    },
    select: {
      id: true
    }
  });
};

export const revokeOtherSessions = async (userId, keepSessionId) => {
  return await prisma.session.updateMany({
    where: {
      user_id: userId,
      NOT: { id: keepSessionId },
      revoked: 0
    },
    data: { revoked: 1 }
  });
};

export const findUserExists = async (userId) => {
  return await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true }
  });
};
