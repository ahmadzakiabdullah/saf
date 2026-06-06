<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Inertia\Inertia;

class TwoFactorChallengeController extends Controller
{
    /**
     * Show the 2FA challenge form.
     */
    public function create(Request $request)
    {
        if (!$request->session()->has('login.id')) {
            return redirect()->route('login');
        }

        return Inertia::render('Auth/TwoFactorChallenge');
    }

    /**
     * Verify the 2FA code.
     */
    public function store(Request $request)
    {
        $request->validate([
            'code' => 'nullable|string',
            'recovery_code' => 'nullable|string',
        ]);

        $userId = $request->session()->get('login.id');
        $remember = $request->session()->get('login.remember', false);

        if (!$userId) {
            return redirect()->route('login');
        }

        $user = \App\Models\User::findOrFail($userId);
        $secret = Crypt::decryptString($user->two_factor_secret);

        // Try TOTP code
        if ($request->filled('code')) {
            $valid = $this->verifyTotpCode($secret, $request->code);

            if (!$valid) {
                return back()->withErrors(['code' => 'The provided 2FA code is invalid.']);
            }
        }
        // Try recovery code
        elseif ($request->filled('recovery_code')) {
            $codes = json_decode(Crypt::decryptString($user->two_factor_recovery_codes), true);
            $recoveryCode = $request->recovery_code;

            if (!in_array($recoveryCode, $codes)) {
                return back()->withErrors(['recovery_code' => 'The provided recovery code is invalid.']);
            }

            // Remove used recovery code
            $codes = array_values(array_filter($codes, fn ($c) => $c !== $recoveryCode));
            $user->forceFill([
                'two_factor_recovery_codes' => Crypt::encryptString(json_encode($codes)),
            ])->save();
        } else {
            return back()->withErrors(['code' => 'Please provide a 2FA code or recovery code.']);
        }

        // Clear session data and log in
        $request->session()->forget(['login.id', 'login.remember']);

        auth()->login($user, $remember);
        $request->session()->regenerate();

        return redirect()->intended(route('dashboard'));
    }

    // ─── TOTP helpers (same as TwoFactorController) ─────

    private function verifyTotpCode(string $secret, string $code): bool
    {
        $timeSlice = floor(time() / 30);
        for ($i = -1; $i <= 1; $i++) {
            if (hash_equals($this->generateTotpCode($secret, $timeSlice + $i), $code)) {
                return true;
            }
        }
        return false;
    }

    private function generateTotpCode(string $base32Secret, int $timeSlice): string
    {
        $secret = $this->base32Decode($base32Secret);
        $time = pack('N*', 0, $timeSlice);
        $hmac = hash_hmac('sha1', $time, $secret, true);
        $offset = ord($hmac[19]) & 0x0F;
        $code = (
            ((ord($hmac[$offset]) & 0x7F) << 24) |
            ((ord($hmac[$offset + 1]) & 0xFF) << 16) |
            ((ord($hmac[$offset + 2]) & 0xFF) << 8) |
            (ord($hmac[$offset + 3]) & 0xFF)
        ) % 1000000;
        return str_pad((string) $code, 6, '0', STR_PAD_LEFT);
    }

    private function base32Decode(string $base32): string
    {
        $chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
        $base32 = strtoupper(rtrim($base32, '='));
        $buffer = 0;
        $bitsLeft = 0;
        $result = '';
        for ($i = 0; $i < strlen($base32); $i++) {
            $val = strpos($chars, $base32[$i]);
            if ($val === false) continue;
            $buffer = ($buffer << 5) | $val;
            $bitsLeft += 5;
            if ($bitsLeft >= 8) {
                $bitsLeft -= 8;
                $result .= chr(($buffer >> $bitsLeft) & 0xFF);
            }
        }
        return $result;
    }
}
