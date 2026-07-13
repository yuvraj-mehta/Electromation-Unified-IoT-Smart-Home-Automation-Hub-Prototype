import { prisma } from '../config/prisma.js';

export const findById = async (id) => {
  return await prisma.user.findUnique({
    where: { id }
  });
};

export const findPictureById = async (id) => {
  return await prisma.user.findUnique({
    where: { id },
    select: { profile_picture: true }
  });
};

export const findEmailsById = async (id) => {
  return await prisma.user.findUnique({
    where: { id },
    select: { secondary_emails: true, pending_secondary_emails: true }
  });
};

export const updateProfile = async (firstname, lastname, language, birthdate, updatedAt, id) => {
  return await prisma.user.update({
    where: { id },
    data: {
      firstname,
      lastname,
      language,
      birthdate,
      updated_at: updatedAt
    }
  });
};

export const updatePassword = async (hash, updatedAt, id) => {
  return await prisma.user.update({
    where: { id },
    data: {
      password_hash: hash,
      updated_at: updatedAt
    }
  });
};

export const updatePicture = async (picture, updatedAt, id) => {
  return await prisma.user.update({
    where: { id },
    data: {
      profile_picture: picture,
      updated_at: updatedAt
    }
  });
};

export const updateEmails = async (emailsJson, updatedAt, id) => {
  return await prisma.user.update({
    where: { id },
    data: {
      secondary_emails: emailsJson,
      updated_at: updatedAt
    }
  });
};

export const updatePendingEmails = async (emailsJson, updatedAt, id) => {
  return await prisma.user.update({
    where: { id },
    data: {
      pending_secondary_emails: emailsJson,
      updated_at: updatedAt
    }
  });
};
