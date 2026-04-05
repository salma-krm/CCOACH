import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerClientSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phoneNumber: z.string().optional(),
  weight: z.coerce.number().positive().optional(),
  height: z.coerce.number().positive().optional(),
  age: z.coerce.number().int().positive().optional(),
  fitnessGoal: z.enum(['WEIGHT_LOSS', 'MUSCLE_GAIN', 'ENDURANCE', 'FLEXIBILITY', 'GENERAL_FITNESS', 'STRENGTH']).optional(),
  activityLevel: z.enum(['SEDENTARY', 'LIGHTLY_ACTIVE', 'MODERATELY_ACTIVE', 'VERY_ACTIVE', 'EXTREMELY_ACTIVE']).optional(),
  medicalNotes: z.string().optional(),
});

export const registerCoachSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phoneNumber: z.string().optional(),
  specialization: z.string().optional(),
  bio: z.string().optional(),
  yearsOfExperience: z.coerce.number().int().nonnegative().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
});

export const updateClientProfileSchema = z.object({
  weight: z.coerce.number().positive().optional(),
  height: z.coerce.number().positive().optional(),
  age: z.coerce.number().int().positive().optional(),
  fitnessGoal: z.enum(['WEIGHT_LOSS', 'MUSCLE_GAIN', 'ENDURANCE', 'FLEXIBILITY', 'GENERAL_FITNESS', 'STRENGTH']).optional(),
  activityLevel: z.enum(['SEDENTARY', 'LIGHTLY_ACTIVE', 'MODERATELY_ACTIVE', 'VERY_ACTIVE', 'EXTREMELY_ACTIVE']).optional(),
  medicalNotes: z.string().optional(),
  phoneNumber: z.string().optional(),
});

export const updateCoachProfileSchema = z.object({
  specialization: z.string().optional(),
  bio: z.string().optional(),
  yearsOfExperience: z.coerce.number().int().nonnegative().optional(),
  certificateUrl: z.string().url().optional().or(z.literal('')),
  phoneNumber: z.string().optional(),
});

export const createVideoSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  videoUrl: z.string().min(1, 'Video URL is required'),
  thumbnailUrl: z.string().optional(),
  videoType: z.enum(['FREE', 'PREMIUM']),
  categoryId: z.coerce.number().optional(),
});

export const createProductSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  price: z.coerce.number().nonnegative('Price must be positive'),
  imageUrl: z.string().optional(),
  categoryId: z.coerce.number().optional(),
  initialStock: z.coerce.number().int().nonnegative('Stock must be >= 0').optional(),
  lowStockThreshold: z.coerce.number().int().nonnegative('Threshold must be >= 0').optional(),
});

export const updateProductSchema = z.object({
  name: z.string().min(1, 'Name is required').optional(),
  description: z.string().optional(),
  price: z.coerce.number().nonnegative().optional(),
  imageUrl: z.string().optional(),
  categoryId: z.coerce.number().optional(),
  active: z.boolean().optional(),
  stockQuantity: z.coerce.number().int().nonnegative('Stock must be >= 0').optional(),
  lowStockThreshold: z.coerce.number().int().nonnegative('Threshold must be >= 0').optional(),
});

export const createCategorySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
});

export const createProgramSchema = z.object({
  name: z.string().min(1, 'Program name is required'),
  description: z.string().optional(),
  durationValue: z.coerce.number().int().positive().optional(),
  durationUnit: z.enum(['WEEK', 'MONTH']).optional(),
  durationWeeks: z.coerce.number().int().positive().optional(),
  days: z.array(z.object({
    dayNumber: z.coerce.number().int().positive(),
    name: z.string().optional(),
    notes: z.string().optional(),
    exercises: z.array(z.object({
      name: z.string().min(1, 'Exercise name is required'),
      setsCount: z.coerce.number().int().nonnegative().optional(),
      repsCount: z.coerce.number().int().nonnegative().optional(),
      durationSeconds: z.coerce.number().int().nonnegative().optional(),
      restSeconds: z.coerce.number().int().nonnegative().optional(),
      orderIndex: z.coerce.number().int().optional(),
      notes: z.string().optional(),
    })),
  })),
  clientId: z.coerce.number().int().positive().optional(),
});

export const sendMessageSchema = z.object({
  receiverId: z.number(),
  content: z.string().min(1, 'Message cannot be empty'),
});

export const createSubscriptionSchema = z.object({
  clientId: z.coerce.number(),
  subscriptionType: z.enum(['MONTHLY', 'QUARTERLY', 'YEARLY']),
});

export type LoginForm = z.infer<typeof loginSchema>;
export type RegisterClientForm = z.infer<typeof registerClientSchema>;
export type RegisterCoachForm = z.infer<typeof registerCoachSchema>;
export type ChangePasswordForm = z.infer<typeof changePasswordSchema>;
export type CreateVideoForm = z.infer<typeof createVideoSchema>;
export type CreateProductForm = z.infer<typeof createProductSchema>;
export type UpdateProductForm = z.infer<typeof updateProductSchema>;
export type CreateCategoryForm = z.infer<typeof createCategorySchema>;
export type CreateProgramForm = z.infer<typeof createProgramSchema>;
export type SendMessageForm = z.infer<typeof sendMessageSchema>;

export const autoGenerateProgramSchema = z.object({
  durationValue: z.coerce.number().int().positive(),
  durationUnit: z.enum(['WEEK', 'MONTH']),
});

export type AutoGenerateProgramForm = z.infer<typeof autoGenerateProgramSchema>;

export const checkoutSchema = z.object({
  shippingAddress: z.string().min(1, 'Shipping address is required'),
  notes: z.string().optional(),
});

export type CheckoutForm = z.infer<typeof checkoutSchema>;
