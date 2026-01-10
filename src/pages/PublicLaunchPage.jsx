import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useLaunchPageBySlug, useSubscribeToLaunchPage } from '../hooks/useQueries';
import { Mail, CheckCircle, ArrowRight } from 'lucide-react';

export default function PublicLaunchPage() {
    const { slug } = useParams();
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');

    const { data: launchPage, isLoading, error: fetchError } = useLaunchPageBySlug(slug);
    const { mutate: subscribe, isPending: isSubmitting } = useSubscribeToLaunchPage();

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');

        if (!email.trim()) {
            setError('Please enter your email address');
            return;
        }

        subscribe(
            {
                slug,
                email: email.trim(),
                name: name.trim() || undefined,
            },
            {
                onSuccess: () => {
                    setSubmitted(true);
                    setEmail('');
                    setName('');
                },
                onError: (err) => {
                    setError(err.response?.data?.message || 'Failed to subscribe. Please try again.');
                },
            }
        );
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-primary-50 to-green-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading launch page...</p>
                </div>
            </div>
        );
    }

    if (fetchError || !launchPage) {
        return (
            <div className="min-h-screen bg-green-100 flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">Page Not Found</h1>
                    <p className="text-gray-600 mb-8">This launch page doesn't exist or has been removed.</p>
                    <a href="/" className="btn-primary">
                        Go Home
                    </a>
                </div>
            </div>
        );
    }

    if (!launchPage.published) {
        return (
            <div className="min-h-screen bg-green-100 flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">Page Not Published</h1>
                    <p className="text-gray-600">This launch page is not yet published.</p>
                </div>
            </div>
        );
    }

    const primaryColor = launchPage.theme?.primaryColor || '#22c55e';
    const fontFamily = launchPage.theme?.font || 'Inter';

    return (
        <div
            className="min-h-screen"
            style={{
                fontFamily: fontFamily,
                backgroundColor: '#ffffff',
            }}
        >
            {/* Hero Section */}
            <section
                className="relative overflow-hidden py-20 md:py-32"
                style={{
                    background: `linear-gradient(135deg, ${primaryColor}15 0%, ${primaryColor}05 100%)`,
                }}
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-4xl mx-auto">
                        <h1
                            className="text-5xl md:text-7xl font-bold mb-6 leading-tight"
                            style={{ color: '#1f2937' }}
                        >
                            {launchPage.content?.headline || 'Coming Soon'}
                        </h1>
                        {launchPage.content?.subheadline && (
                            <p className="text-xl md:text-2xl text-gray-600 mb-12 leading-relaxed">
                                {launchPage.content.subheadline}
                            </p>
                        )}

                        {/* Email Subscription Form */}
                        {!submitted ? (
                            <form onSubmit={handleSubmit} className="max-w-md mx-auto">
                                <div className="flex flex-col sm:flex-row gap-3">
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Enter your email"
                                        className="flex-1 px-6 py-4 rounded-lg border-2 border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-lg"
                                        required
                                        disabled={isSubmitting}
                                    />
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="px-8 py-4 rounded-lg font-bold text-white text-lg transition-all hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
                                        style={{ backgroundColor: primaryColor }}
                                    >
                                        {isSubmitting ? (
                                            'Subscribing...'
                                        ) : (
                                            <>
                                                {launchPage.content?.cta?.text || 'Get Early Access'}
                                                <ArrowRight size={20} />
                                            </>
                                        )}
                                    </button>
                                </div>
                                {error && (
                                    <p className="text-red-600 text-sm mt-2 text-left">{error}</p>
                                )}
                                {name && (
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Your name (optional)"
                                        className="w-full mt-3 px-6 py-3 rounded-lg border-2 border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                        disabled={isSubmitting}
                                    />
                                )}
                            </form>
                        ) : (
                            <div className="max-w-md mx-auto p-6 bg-green-100 border-2 border-green-300 rounded-lg">
                                <div className="flex items-center gap-3 justify-center">
                                    <CheckCircle size={24} className="text-green-600" />
                                    <p className="text-green-800 font-medium">
                                        Successfully subscribed! We'll notify you when we launch.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* Features Section */}
            {launchPage.content?.features && launchPage.content.features.length > 0 && (
                <section className="py-20 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid md:grid-cols-3 gap-8">
                            {launchPage.content.features.map((feature, index) => (
                                <div key={index} className="text-center">
                                    <div className="text-5xl mb-4">{feature.icon || '✨'}</div>
                                    <h3 className="text-2xl font-bold text-gray-900 mb-3">
                                        {feature.title}
                                    </h3>
                                    <p className="text-gray-600 leading-relaxed">
                                        {feature.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Testimonials Section */}
            {launchPage.content?.testimonials && launchPage.content.testimonials.length > 0 && (
                <section className="py-20 bg-green-100">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">
                            What People Are Saying
                        </h2>
                        <div className="grid md:grid-cols-3 gap-8">
                            {launchPage.content.testimonials.map((testimonial, index) => (
                                <div key={index} className="bg-white rounded-lg p-6 shadow-md">
                                    <p className="text-gray-700 mb-4 italic">"{testimonial.quote}"</p>
                                    <div className="flex items-center gap-3">
                                        {testimonial.avatar && (
                                            <img
                                                src={testimonial.avatar}
                                                alt={testimonial.name}
                                                className="w-12 h-12 rounded-full"
                                            />
                                        )}
                                        <div>
                                            <p className="font-bold text-gray-900">{testimonial.name}</p>
                                            {testimonial.role && (
                                                <p className="text-sm text-gray-600">{testimonial.role}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* CTA Section */}
            {launchPage.content?.cta?.url && (
                <section
                    className="py-20"
                    style={{
                        background: `linear-gradient(135deg, ${primaryColor}15 0%, ${primaryColor}05 100%)`,
                    }}
                >
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                        <a
                            href={launchPage.content.cta.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block px-8 py-4 rounded-lg font-bold text-white text-lg transition-all hover:opacity-90"
                            style={{ backgroundColor: primaryColor }}
                        >
                            {launchPage.content.cta.text || 'Get Started'}
                        </a>
                    </div>
                </section>
            )}

            {/* Footer */}
            <footer className="bg-gray-900 text-gray-400 py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <p>&copy; {new Date().getFullYear()} LaunchPilot. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}

