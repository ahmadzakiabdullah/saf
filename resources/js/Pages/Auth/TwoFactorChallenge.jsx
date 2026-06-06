import GuestLayout from '@/Layouts/GuestLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function TwoFactorChallenge() {
    const [useRecovery, setUseRecovery] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        code: '',
        recovery_code: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('two-factor.challenge.verify'));
    };

    return (
        <GuestLayout>
            <Head title="Two-Factor Authentication" />

            <div className="mb-4 text-sm text-gray-600">
                {useRecovery
                    ? 'Please enter one of your emergency recovery codes to confirm access to your account.'
                    : 'Please enter the authentication code from your authenticator app to confirm access to your account.'}
            </div>

            <form onSubmit={submit}>
                {!useRecovery ? (
                    <div>
                        <InputLabel htmlFor="code" value="Authentication Code" />
                        <TextInput
                            id="code"
                            type="text"
                            name="code"
                            value={data.code}
                            className="mt-1 block w-full tracking-widest text-center text-lg"
                            autoComplete="one-time-code"
                            isFocused={true}
                            maxLength={6}
                            placeholder="000000"
                            onChange={(e) => setData('code', e.target.value.replace(/\D/g, ''))}
                        />
                        <InputError message={errors.code} className="mt-2" />
                    </div>
                ) : (
                    <div>
                        <InputLabel htmlFor="recovery_code" value="Recovery Code" />
                        <TextInput
                            id="recovery_code"
                            type="text"
                            name="recovery_code"
                            value={data.recovery_code}
                            className="mt-1 block w-full font-mono tracking-wider"
                            autoComplete="off"
                            isFocused={true}
                            placeholder="XXXX-XXXX"
                            onChange={(e) => setData('recovery_code', e.target.value)}
                        />
                        <InputError message={errors.recovery_code} className="mt-2" />
                    </div>
                )}

                <div className="mt-4 flex items-center justify-between">
                    <button
                        type="button"
                        className="text-sm text-gray-600 underline hover:text-gray-900"
                        onClick={() => {
                            setUseRecovery(!useRecovery);
                            setData({ code: '', recovery_code: '' });
                        }}
                    >
                        {useRecovery ? 'Use authentication code' : 'Use a recovery code'}
                    </button>

                    <PrimaryButton disabled={processing}>
                        {processing ? 'Verifying...' : 'Verify'}
                    </PrimaryButton>
                </div>
            </form>
        </GuestLayout>
    );
}
