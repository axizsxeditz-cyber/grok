import React from "react";
import { useNotification } from "./NotificationContext";

export default function AuthModal({ isOpen, onClose, onLogin }) {
    const [mode, setMode] = React.useState('login'); 
    const [step, setStep] = React.useState('credentials'); 

    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [name, setName] = React.useState('');
    const [otp, setOtp] = React.useState('');
    const [isLoading, setIsLoading] = React.useState(false);

    const { addNotification } = useNotification();

    React.useEffect(() => {
        if (isOpen) resetForm();
    }, [isOpen]);

    const resetForm = () => {
        setMode('login');
        setStep('credentials');
        setEmail('');
        setPassword('');
        setName('');
        setOtp('');
        setIsLoading(false);
    };

    const sendOtp = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            if (!email) throw new Error("Email is required");

            const res = await fetch("/api/otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "send", email })
            });

            const data = await res.json();
            if (!data.success) throw new Error(data.error || "Failed to send OTP");

            addNotification('success', `OTP sent to ${email}`, 'Check your inbox');
            setStep('verification');
        } catch (err) {
            addNotification('error', err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const verifyOtpAndSignup = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            if (!otp) throw new Error("Enter the OTP");

            const res = await fetch("/api/otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "verify", email, otp })
            });

            const data = await res.json();
            if (!data.success) throw new Error(data.error || "OTP invalid");

            const newUser = { email, name, password, plan: "free", avatar: null };
            onLogin(newUser);
            addNotification('success', 'OTP verified, account ready!', 'Welcome');
            onClose();
        } catch (err) {
            addNotification('error', err.message);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
            <div 
                className="relative w-full max-w-[1000px] h-[600px] bg-black border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close Button */}
                <button 
                    onClick={onClose}
                    className="absolute top-6 left-6 p-2 text-gray-500 hover:text-white rounded-full hover:bg-white/10 z-20"
                >
                    ×
                </button>

                {/* Left Side: Form */}
                <div className="w-full md:w-1/2 h-full flex flex-col justify-center px-8 md:px-12 relative z-10 bg-black">
                    <div className="mb-8 text-center md:text-left">
                        <h2 className="text-3xl font-bold text-white mb-2">
                            {step === 'verification' ? 'Check your email' : (mode === 'signup' ? 'Create your account' : 'Sign in to Aura')}
                        </h2>
                        {step !== 'verification' && <p className="text-gray-500">{mode === 'signup' ? 'Join Aura to explore the universe' : 'Welcome back'}</p>}
                    </div>

                    {step === 'credentials' && (
                        <form onSubmit={sendOtp} className="space-y-4 max-w-sm mx-auto md:mx-0">
                            {mode === 'signup' && (
                                <input 
                                    value={name} 
                                    onChange={(e) => setName(e.target.value)} 
                                    placeholder="Display Name" 
                                    className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-white transition-all" 
                                />
                            )}
                            <input 
                                type="email" 
                                value={email} 
                                onChange={(e) => setEmail(e.target.value)} 
                                placeholder="Email address" 
                                className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-white transition-all" 
                            />
                            <input 
                                type="password" 
                                value={password} 
                                onChange={(e) => setPassword(e.target.value)} 
                                placeholder="Password" 
                                className="w-full bg-transparent border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-white transition-all" 
                                minLength={8} 
                            />
                            <button 
                                type="submit" 
                                disabled={isLoading} 
                                className="w-full bg-white text-black font-bold py-3 rounded-full hover:bg-gray-200 transition-colors"
                            >
                                {isLoading ? 'Processing...' : (mode === 'signup' ? 'Create Account' : 'Sign In')}
                            </button>
                            <div className="text-center mt-4">
                                <span className="text-gray-500 text-sm">{mode === 'signup' ? 'Already have an account?' : "Don't have an account?"}</span>
                                <button 
                                    type="button"
                                    onClick={() => setMode(mode === 'signup' ? 'login' : 'signup')} 
                                    className="ml-2 text-white text-sm font-bold hover:underline"
                                >
                                    {mode === 'signup' ? 'Sign in' : 'Sign up'}
                                </button>
                            </div>
                        </form>
                    )}

                    {step === 'verification' && (
                        <form onSubmit={verifyOtpAndSignup} className="max-w-sm mx-auto md:mx-0 space-y-6 animate-fade-in-up">
                            <p className="text-gray-400 mb-6 text-sm">We sent a verification code to <span className="text-white font-bold">{email}</span>.</p>
                            <input 
                                type="text" 
                                value={otp} 
                                onChange={(e) => setOtp(e.target.value)} 
                                maxLength={6} 
                                placeholder="000000" 
                                className="w-full bg-transparent border-b-2 border-white/20 px-4 py-3 text-white text-center text-3xl tracking-[0.5em] font-mono focus:outline-none focus:border-white transition-all" 
                            />
                            <button 
                                type="submit" 
                                disabled={isLoading} 
                                className="w-full bg-white text-black font-bold py-3 rounded-full hover:bg-gray-200 transition-colors"
                            >
                                {isLoading ? 'Verifying...' : 'Verify & Create Account'}
                            </button>
                            <button 
                                type="button" 
                                onClick={() => setStep('credentials')} 
                                className="w-full text-center text-sm text-gray-500 hover:text-white"
                            >
                                Back to details
                            </button>
                        </form>
                    )}
                </div>

                {/* Right Side: Visuals */}
                <div className="hidden md:flex w-1/2 h-full bg-[#050505] relative items-center justify-center overflow-hidden border-l border-white/5">
                    {/* Background Glows */}
                    <div className="absolute right-0 top-0 w-full h-full bg-gradient-to-l from-blue-900/20 via-transparent to-transparent"></div>
                    <div className="absolute bottom-0 right-0 w-3/4 h-3/4 bg-gradient-to-tl from-purple-900/20 via-transparent to-transparent"></div>
                    
                    <div className="relative z-10 text-center p-8">
                        <div className="w-20 h-20 bg-white/5 backdrop-blur-xl rounded-3xl flex items-center justify-center mx-auto mb-8 border border-white/10 shadow-2xl">
                            <div className="text-4xl text-white">✨</div>
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-2">Unlock the Universe</h3>
                        <p className="text-gray-400 max-w-xs mx-auto text-sm leading-relaxed">
                            Experience the next generation of AI with Aura. Fast, intelligent, and designed for you.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
