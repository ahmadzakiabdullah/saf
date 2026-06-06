<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Str;
use Inertia\Inertia;

class TwoFactorController extends Controller
{
    /**
     * Show 2FA setup page.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        return Inertia::render('Security/TwoFactor', [
            'enabled' => $user->hasTwoFactorEnabled(),
            'confirmed' => !is_null($user->two_factor_confirmed_at),
        ]);
    }

    /**
     * Enable 2FA — generate secret & recovery codes.
     */
    public function enable(Request $request)
    {
        $user = $request->user();

        if ($user->two_factor_secret) {
            return back()->with('error', '2FA is already set up. Disable it first to re-enable.');
        }

        // Generate a TOTP secret (Base32, 20 bytes = 32 chars)
        $secret = $this->generateBase32Secret();

        $user->forceFill([
            'two_factor_secret' => Crypt::encryptString($secret),
            'two_factor_recovery_codes' => Crypt::encryptString(
                json_encode($this->generateRecoveryCodes())
            ),
            'two_factor_confirmed_at' => null,
        ])->save();

        return back()->with('success', '2FA has been enabled. Please scan the QR code and confirm.');
    }

    /**
     * Get the QR code SVG and secret for setup.
     */
    public function setup(Request $request)
    {
        $user = $request->user();

        if (!$user->two_factor_secret) {
            return response()->json(['error' => '2FA not enabled'], 400);
        }

        $secret = Crypt::decryptString($user->two_factor_secret);
        $appName = config('app.name', 'SAF');
        $otpauthUrl = "otpauth://totp/{$appName}:{$user->email}?secret={$secret}&issuer={$appName}&digits=6&period=30&algorithm=SHA1";

        return response()->json([
            'secret' => $secret,
            'qr_url' => $otpauthUrl,
            'recovery_codes' => $user->two_factor_confirmed_at
                ? []
                : json_decode(Crypt::decryptString($user->two_factor_recovery_codes), true),
        ]);
    }

    /**
     * Confirm 2FA by verifying a TOTP code.
     */
    public function confirm(Request $request)
    {
        $request->validate([
            'code' => ['required', 'string', 'size:6'],
        ]);

        $user = $request->user();

        if (!$user->two_factor_secret) {
            return back()->with('error', '2FA is not enabled.');
        }

        $secret = Crypt::decryptString($user->two_factor_secret);

        if (!$this->verifyTotpCode($secret, $request->code)) {
            return back()->withErrors(['code' => 'The provided 2FA code is invalid.']);
        }

        $user->forceFill([
            'two_factor_confirmed_at' => now(),
        ])->save();

        return back()->with('success', '2FA has been confirmed and is now active.');
    }

    /**
     * Get recovery codes.
     */
    public function recoveryCodes(Request $request)
    {
        $user = $request->user();

        if (!$user->two_factor_secret) {
            return response()->json(['codes' => []]);
        }

        return response()->json([
            'codes' => json_decode(Crypt::decryptString($user->two_factor_recovery_codes), true),
        ]);
    }

    /**
     * Regenerate recovery codes.
     */
    public function regenerateRecoveryCodes(Request $request)
    {
        $user = $request->user();

        if (!$user->two_factor_secret) {
            return back()->with('error', '2FA is not enabled.');
        }

        $user->forceFill([
            'two_factor_recovery_codes' => Crypt::encryptString(
                json_encode($this->generateRecoveryCodes())
            ),
        ])->save();

        return back()->with('success', 'Recovery codes have been regenerated.');
    }

    /**
     * Disable 2FA.
     */
    public function disable(Request $request)
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        $user->forceFill([
            'two_factor_secret' => null,
            'two_factor_recovery_codes' => null,
            'two_factor_confirmed_at' => null,
        ])->save();

        return back()->with('success', '2FA has been disabled.');
    }

    // ─── Helpers ─────────────────────────────────────────

    /**
     * Generate a Base32 secret key.
     */
    private function generateBase32Secret(int $length = 32): string
    {
        $chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
        $secret = '';
        for ($i = 0; $i < $length; $i++) {
            $secret .= $chars[random_int(0, 31)];
        }
        return $secret;
    }

    /**
     * Generate 8 recovery codes.
     */
    private function generateRecoveryCodes(): array
    {
        return Collection::times(8, function () {
            return Str::upper(Str::random(4)) . '-' . Str::upper(Str::random(4));
        })->toArray();
    }

    /**
     * Verify a TOTP code against a secret.
     * Supports ±1 time window (30-second intervals).
     */
    private function verifyTotpCode(string $secret, string $code): bool
    {
        $timeSlice = floor(time() / 30);

        // Check current and adjacent time windows (±1)
        for ($i = -1; $i <= 1; $i++) {
            $calculatedCode = $this->generateTotpCode($secret, $timeSlice + $i);
            if (hash_equals($calculatedCode, $code)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Generate a TOTP code for a given time slice.
     */
    private function generateTotpCode(string $base32Secret, int $timeSlice): string
    {
        // Decode Base32
        $secret = $this->base32Decode($base32Secret);

        // Pack time into binary
        $time = pack('N*', 0, $timeSlice);

        // HMAC-SHA1
        $hmac = hash_hmac('sha1', $time, $secret, true);

        // Dynamic truncation
        $offset = ord($hmac[19]) & 0x0F;
        $code = (
            ((ord($hmac[$offset]) & 0x7F) << 24) |
            ((ord($hmac[$offset + 1]) & 0xFF) << 16) |
            ((ord($hmac[$offset + 2]) & 0xFF) << 8) |
            (ord($hmac[$offset + 3]) & 0xFF)
        ) % 1000000;

        return str_pad((string) $code, 6, '0', STR_PAD_LEFT);
    }

    /**
     * Decode a Base32 string.
     */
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
