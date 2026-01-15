'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';

const registerSchema = z.object({
    email: z.string().email('Veuillez entrer une adresse email valide'),
    password: z
        .string()
        .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
        .regex(/[A-Z]/, 'Le mot de passe doit contenir au moins une majuscule')
        .regex(/[a-z]/, 'Le mot de passe doit contenir au moins une minuscule')
        .regex(/[0-9]/, 'Le mot de passe doit contenir au moins un chiffre'),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['confirmPassword'],
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const router = useRouter();
    const { register: registerUser } = useAuth();

    const {
        register,
        handleSubmit,
        formState: { errors },
        watch,
    } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
    });

    const password = watch('password', '');

    const passwordRequirements = [
        { met: password.length >= 8, text: 'Au moins 8 caractères' },
        { met: /[A-Z]/.test(password), text: 'Une lettre majuscule' },
        { met: /[a-z]/.test(password), text: 'Une lettre minuscule' },
        { met: /[0-9]/.test(password), text: 'Un chiffre' },
    ];

    const onSubmit = async (data: RegisterFormData) => {
        setError('');
        setIsSubmitting(true);

        try {
            await registerUser(data.email, data.password);
            router.push('/map');
        } catch (err: unknown) {
            const error = err as { message?: string };
            setError(error.message || 'Une erreur est survenue lors de l\'inscription');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="min-h-screen flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <Link href="/" className="inline-block">
                        <div className="w-16 h-16 bg-gradient-to-br from-forest-400 to-forest-700 rounded-full flex items-center justify-center shadow-xl mx-auto mb-4">
                            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                            </svg>
                        </div>
                    </Link>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        Créer un compte
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-2">
                        Rejoignez Forest BD Viewer
                    </p>
                </div>

                {/* Form */}
                <div className="glass-panel p-8">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        {error && (
                            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
                                {error}
                            </div>
                        )}

                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Adresse email
                            </label>
                            <input
                                {...register('email')}
                                type="email"
                                id="email"
                                className={`input-field ${errors.email ? 'input-error' : ''}`}
                                placeholder="vous@exemple.com"
                            />
                            {errors.email && (
                                <p className="error-message">{errors.email.message}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Mot de passe
                            </label>
                            <input
                                {...register('password')}
                                type="password"
                                id="password"
                                className={`input-field ${errors.password ? 'input-error' : ''}`}
                                placeholder="••••••••"
                            />
                            {errors.password && (
                                <p className="error-message">{errors.password.message}</p>
                            )}

                            {/* Password requirements */}
                            <div className="mt-3 space-y-1">
                                {passwordRequirements.map((req, index) => (
                                    <div key={index} className="flex items-center text-sm">
                                        <span className={`mr-2 ${req.met ? 'text-forest-600' : 'text-gray-400'}`}>
                                            {req.met ? '✓' : '○'}
                                        </span>
                                        <span className={req.met ? 'text-forest-600' : 'text-gray-500'}>
                                            {req.text}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Confirmer le mot de passe
                            </label>
                            <input
                                {...register('confirmPassword')}
                                type="password"
                                id="confirmPassword"
                                className={`input-field ${errors.confirmPassword ? 'input-error' : ''}`}
                                placeholder="••••••••"
                            />
                            {errors.confirmPassword && (
                                <p className="error-message">{errors.confirmPassword.message}</p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full btn-primary py-3 flex items-center justify-center"
                        >
                            {isSubmitting ? (
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                            ) : (
                                'Créer mon compte'
                            )}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-gray-600 dark:text-gray-400">
                            Déjà un compte?{' '}
                            <Link href="/login" className="text-forest-600 hover:text-forest-700 font-medium">
                                Se connecter
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </main>
    );
}
