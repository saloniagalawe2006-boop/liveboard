import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
} from 'firebase/auth';
import { FirebaseError } from 'firebase/app';
import { auth } from '../firebase';

function friendlyError(code: string): string {
    switch (code) {
        case 'auth/invalid-email':
            return 'Please enter a valid email.';
        case 'auth/email-already-in-use':
            return 'This email already has an account. Try logging in.';
        case 'auth/weak-password':
            return 'Password must be at least 6 characters.';
        case 'auth/invalid-credential':
        case 'auth/user-not-found':
        case 'auth/wrong-password':
            return 'Email or password is wrong.';
        default:
            return 'Something went wrong. Please try again.';
    }
}

function Login() {
    const [isSignup, setIsSignup] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const from = (location.state as { from?: string } | null)?.from ?? '/';

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError('');
        setBusy(true);
        try {
            if (isSignup) {
                await createUserWithEmailAndPassword(auth, email, password);
            } else {
                await signInWithEmailAndPassword(auth, email, password);
            }
            navigate(from, { replace: true });
        } catch (err) {
            setError(
                err instanceof FirebaseError
                    ? friendlyError(err.code)
                    : 'Something went wrong. Please try again.'
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="app narrow">
            <h1>LiveBoard</h1>
            <h2>{isSignup ? 'Create account' : 'Log in'}</h2>

            <form className="auth-form" onSubmit={handleSubmit}>
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <input
                    type="password"
                    placeholder="Password (min 6 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                <button type="submit" className="primary" disabled={busy}>
                    {busy ? 'Please wait...' : isSignup ? 'Sign up' : 'Log in'}
                </button>
            </form>

            {error && <p className="error">{error}</p>}

            <button className="link-btn" onClick={() => setIsSignup(!isSignup)}>
                {isSignup ? 'Already have an account? Log in' : 'New here? Create an account'}
            </button>
        </div>
    );
}

export default Login;